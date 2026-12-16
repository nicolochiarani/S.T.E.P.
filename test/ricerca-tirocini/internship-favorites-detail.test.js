import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Internship } from "../../src/models/internship.js";
import { Student } from "../../src/models/student.js";
import { Company } from "../../src/models/company.js";
import { Application } from "../../src/models/application.js";
import { signToken } from "../../src/utils/crypto.js";

let mongoServer;
let studentToken;
let companyToken;
let studentId = "60c72b2f9b1d8b2d88f34e5c";
let companyId = "60c72b2f9b1d8b2d88f34e5b";
let schoolId = "60c72b2f9b1d8b2d88f34e5a";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);

  studentToken = signToken({
    id: studentId,
    email: "mario.rossi@itismarconi.edu",
    role: "student",
  });

  companyToken = signToken({
    id: companyId,
    email: "hr@technova.it",
    role: "company",
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Internship.deleteMany({});
  await Student.deleteMany({});
  await Company.deleteMany({});
  await Application.deleteMany({});

  // Creiamo lo studente nel DB
  await Student.create({
    _id: studentId,
    email: "mario.rossi@itismarconi.edu",
    name: "Mario",
    surname: "Rossi",
    birthDate: new Date("2002-05-14"),
    degreeCourse: "Informatica e Telecomunicazioni",
    targetLevel: "diploma",
    schoolId: schoolId,
    role: "student",
    favoriteInternships: [],
  });

  // Creiamo l'azienda
  await Company.create({
    _id: companyId,
    vatNumber: "12345678901",
    name: "TechNova Srl",
    email: "hr@technova.it",
    passwordHash: "passwordHash123",
    role: "company",
    location: "Milano (MI)",
  });
});

describe("US-09 – Aggiunta ai preferiti, dettaglio offerta e monitoraggio interesse", () => {

  describe("GET /api/v1/internships/:id - Dettaglio offerta per lo studente", () => {
    
    test("Dovrebbe caricare correttamente i dettagli di un'offerta attiva includendo i contatori e lo stato di preferito/candidato", async () => {
      const offerta = await Internship.create({
        companyId: companyId,
        title: "Sviluppatore Web Frontend Vue",
        description: "Cerchiamo un tirocinante per sviluppo app web in Vue 3 e JS.",
        activities: "Sviluppo componenti e test.",
        requirements: "Conoscenza di HTML, CSS, JavaScript.",
        startDate: new Date("2027-03-01"),
        endDate: new Date("2027-08-31"),
        availableSpots: 2,
        totalSpots: 3,
        target: "high_school",
        workMode: "hybrid",
        sector: "Informatica",
        keywords: ["vue", "frontend"],
        status: "active",
        location: "Milano (MI)",
      });

      // Aggiungiamo ai preferiti per incrementare il contatore interestedCount
      await Student.findByIdAndUpdate(studentId, {
        $push: { favoriteInternships: offerta._id }
      });

      // Creiamo una candidatura attiva
      await Application.create({
        studentId: studentId,
        internshipId: offerta._id,
        schoolId: schoolId,
        status: "pending",
        statusHistory: [{
          status: "pending",
          changedBy: new mongoose.Types.ObjectId(studentId),
          role: "student"
        }]
      });

      const res = await request(app)
        .get(`/api/v1/internships/${offerta._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(offerta._id.toString());
      expect(res.body.title).toBe("Sviluttatore Web Frontend Vue".replace("Sviluttatore", "Sviluppatore"));
      expect(res.body.companyName).toBe("TechNova Srl");
      expect(res.body.isFavorite).toBe(true);
      expect(res.body.hasApplied).toBe(true);
      expect(res.body.interestedCount).toBe(1);
      expect(res.body.applicationsCount).toBe(1);
      expect(res.body.status).toBe("active");
    });

    test("Dovrebbe caricare i dettagli di un'offerta archiviata (sola lettura)", async () => {
      const offerta = await Internship.create({
        companyId: companyId,
        title: "Sviluppatore React Archiviato",
        description: "Descrizione.",
        activities: "Attività.",
        requirements: "Requisiti.",
        startDate: new Date("2027-03-01"),
        endDate: new Date("2027-08-31"),
        availableSpots: 0,
        totalSpots: 2,
        target: "high_school",
        workMode: "remote",
        sector: "Informatica",
        status: "archived",
      });

      const res = await request(app)
        .get(`/api/v1/internships/${offerta._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("archived");
      expect(res.body.isFavorite).toBe(false);
    });

    test("Dovrebbe restituire 400 se l'ID è malformato", async () => {
      const res = await request(app)
        .get("/api/v1/internships/ID_MALFORMATO")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "Identificativo offerta non valido");
    });

    test("Dovrebbe restituire 404 se l'offerta non esiste", async () => {
      const randomId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/v1/internships/${randomId}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Offerta di tirocinio non trovata");
    });
  });

  describe("POST /api/v1/students/me/favorites/:internshipId - Aggiunta ai preferiti", () => {

    test("Dovrebbe aggiungere un'offerta ai preferiti e incrementare il contatore degli utenti interessati", async () => {
      const offerta = await Internship.create({
        companyId: companyId,
        title: "Node.js Developer",
        description: "Backend.",
        activities: "Attività.",
        requirements: "Requisiti.",
        startDate: new Date("2027-03-01"),
        endDate: new Date("2027-08-31"),
        availableSpots: 1,
        target: "high_school",
        workMode: "remote",
        sector: "Informatica",
        status: "active",
      });

      const res = await request(app)
        .post(`/api/v1/students/me/favorites/${offerta._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.isFavorite).toBe(true);
      expect(res.body.interestedCount).toBe(1);
      expect(res.body.internshipId).toBe(offerta._id.toString());

      // Verifica persistenza DB
      const dbStudent = await Student.findById(studentId);
      expect(dbStudent.favoriteInternships).toContainEqual(offerta._id);
    });

    test("L'operazione dovrebbe essere idempotente", async () => {
      const offerta = await Internship.create({
        companyId: companyId,
        title: "Sviluppatore Angular",
        description: "Frontend.",
        activities: "Attività.",
        requirements: "Requisiti.",
        startDate: new Date("2027-03-01"),
        endDate: new Date("2027-08-31"),
        availableSpots: 1,
        target: "high_school",
        workMode: "onsite",
        sector: "Informatica",
        status: "active",
      });

      // Prima chiamata
      await request(app)
        .post(`/api/v1/students/me/favorites/${offerta._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      // Seconda chiamata
      const res = await request(app)
        .post(`/api/v1/students/me/favorites/${offerta._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.interestedCount).toBe(1); // Non deve raddoppiare o salire a 2

      const dbStudent = await Student.findById(studentId);
      expect(dbStudent.favoriteInternships.length).toBe(1);
    });

    test("Dovrebbe bloccare l'aggiunta ai preferiti se l'offerta è archiviata", async () => {
      const offertaArchiviata = await Internship.create({
        companyId: companyId,
        title: "Sviluppatore React Archiviato",
        description: "Descrizione.",
        activities: "Attività.",
        requirements: "Requisiti.",
        startDate: new Date("2027-03-01"),
        endDate: new Date("2027-08-31"),
        availableSpots: 0,
        target: "high_school",
        workMode: "remote",
        sector: "Informatica",
        status: "archived",
      });

      const res = await request(app)
        .post(`/api/v1/students/me/favorites/${offertaArchiviata._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "Non è possibile aggiungere ai preferiti un'offerta archiviata");
    });
  });

  describe("DELETE /api/v1/students/me/favorites/:internshipId - Rimozione dai preferiti", () => {
    
    test("Dovrebbe rimuovere l'offerta dai preferiti e ricalcolare correttamente interessati e favorites (retrocompatibilità)", async () => {
      const offerta = await Internship.create({
        companyId: companyId,
        title: "Tirocinio DevOps",
        description: "Docker e K8s.",
        activities: "Attività.",
        requirements: "Requisiti.",
        startDate: new Date("2027-03-01"),
        endDate: new Date("2027-08-31"),
        availableSpots: 1,
        target: "high_school",
        workMode: "remote",
        sector: "Informatica",
        status: "active",
      });

      // Pre-salvataggio nei preferiti
      await Student.findByIdAndUpdate(studentId, {
        $push: { favoriteInternships: offerta._id }
      });

      const res = await request(app)
        .delete(`/api/v1/students/me/favorites/${offerta._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Offerta rimossa dai preferiti");
      expect(res.body.isFavorite).toBe(false);
      expect(res.body.interestedCount).toBe(0);
      expect(res.body.favorites).toEqual([]); // Deve esserci per retrocompatibilità

      const dbStudent = await Student.findById(studentId);
      expect(dbStudent.favoriteInternships).not.toContainEqual(offerta._id);
    });
  });

  describe("Controlli di autorizzazione globale", () => {

    test("Dovrebbe bloccare l'accesso se non autenticato (401)", async () => {
      const randomId = new mongoose.Types.ObjectId();
      const resGet = await request(app).get(`/api/v1/internships/${randomId}`);
      expect(resGet.status).toBe(401);

      const resPost = await request(app).post(`/api/v1/students/me/favorites/${randomId}`);
      expect(resPost.status).toBe(401);
    });

    test("Dovrebbe bloccare l'accesso se l'utente non ha ruolo student (403)", async () => {
      const randomId = new mongoose.Types.ObjectId();
      const resGet = await request(app)
        .get(`/api/v1/internships/${randomId}`)
        .set("Authorization", `Bearer ${companyToken}`);
      expect(resGet.status).toBe(403);

      const resPost = await request(app)
        .post(`/api/v1/students/me/favorites/${randomId}`)
        .set("Authorization", `Bearer ${companyToken}`);
      expect(resPost.status).toBe(403);
    });
  });

});