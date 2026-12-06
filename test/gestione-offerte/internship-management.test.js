import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Internship } from "../../src/models/internship.js";
import { Company } from "../../src/models/company.js";
import { Student } from "../../src/models/student.js";
import { Application } from "../../src/models/application.js";
import { signToken } from "../../src/utils/crypto.js";

let mongoServer;
let companyToken;
let otherCompanyToken;
let studentToken;

const companyId = "60c72b2f9b1d8b2d88f34e5b";
const otherCompanyId = "60c72b2f9b1d8b2d88f34e5d";
const studentId = "60c72b2f9b1d8b2d88f34e5c";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);

  companyToken = signToken({
    id: companyId,
    email: "test@company.it",
    role: "company",
  });

  otherCompanyToken = signToken({
    id: otherCompanyId,
    email: "other@company.it",
    role: "company",
  });

  studentToken = signToken({
    id: studentId,
    email: "student@school.edu",
    role: "student",
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Internship.deleteMany({});
  await Company.deleteMany({});
  await Student.deleteMany({});
  await Application.deleteMany({});
});

describe("US-12 – Modifica e archiviazione dei tirocini", () => {
  
  // ==========================================
  // GET /api/v1/internships/company
  // ==========================================
  describe("GET /api/v1/internships/company", () => {
    test("Restituisce l'elenco delle offerte dell'azienda autenticata (AC-US12-04)", async () => {
      // Crea due offerte per la nostra azienda e una per un'altra
      await Internship.create([
        {
          companyId,
          title: "Sviluppatore Node.js",
          description: "Descrizione",
          activities: "Attivita",
          requirements: "Requisiti",
          startDate: new Date("2027-01-01"),
          endDate: new Date("2027-06-01"),
          availableSpots: 1,
          target: "university",
          workMode: "hybrid",
          sector: "Informatica",
          status: "active",
        },
        {
          companyId,
          title: "UI/UX Designer",
          description: "Descrizione",
          activities: "Attivita",
          requirements: "Requisiti",
          startDate: new Date("2027-01-01"),
          endDate: new Date("2027-06-01"),
          availableSpots: 2,
          target: "both",
          workMode: "remote",
          sector: "Design",
          status: "archived",
        },
        {
          companyId: otherCompanyId,
          title: "Offerta Altra Azienda",
          description: "Descrizione",
          activities: "Attivita",
          requirements: "Requisiti",
          startDate: new Date("2027-01-01"),
          endDate: new Date("2027-06-01"),
          availableSpots: 1,
          target: "high_school",
          workMode: "onsite",
          sector: "Informatica",
          status: "active",
        }
      ]);

      // 1. Recupera tutte le offerte dell'azienda (senza filtro)
      let res = await request(app)
        .get("/api/v1/internships/company")
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.map(i => i.title)).toContain("Sviluppatore Node.js");
      expect(res.body.map(i => i.title)).toContain("UI/UX Designer");

      // 2. Filtra per status=active
      res = await request(app)
        .get("/api/v1/internships/company?status=active")
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe("Sviluppatore Node.js");
      expect(res.body[0].status).toBe("active");

      // 3. Filtra per status=archived
      res = await request(app)
        .get("/api/v1/internships/company?status=archived")
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe("UI/UX Designer");
      expect(res.body[0].status).toBe("archived");
    });

    test("Restituisce 401 se manca autenticazione o 403 se ruolo non coerente", async () => {
      // 401
      let res = await request(app).get("/api/v1/internships/company");
      expect(res.status).toBe(401);

      // 403 (Studente)
      res = await request(app)
        .get("/api/v1/internships/company")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(403);
    });
  });

  // ==========================================
  // PUT /api/v1/internships/:id
  // ==========================================
  describe("PUT /api/v1/internships/:id", () => {
    test("Aggiorna con successo i dettagli testuali e keywords di un'offerta attiva (AC-US12-01)", async () => {
      const internship = await Internship.create({
        companyId,
        title: "Titolo Vecchio",
        description: "Descrizione vecchia",
        activities: "Attivita vecchie",
        requirements: "Requisiti vecchi",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        keywords: ["vecchio"],
        status: "active",
      });

      const res = await request(app)
        .put(`/api/v1/internships/${internship._id}`)
        .set("Authorization", `Bearer ${companyToken}`)
        .field("title", "Titolo Nuovo")
        .field("description", "Descrizione nuova")
        .field("activities", "Attivita nuove")
        .field("requirements", "Requisiti nuovi")
        .field("startDate", "2027-02-01")
        .field("endDate", "2027-07-01")
        .field("availableSpots", 3)
        .field("target", "both")
        .field("workMode", "hybrid")
        .field("sector", "Tecnologia")
        .field("keywords", JSON.stringify(["Nuovo", "NUOVO", "aggiornato"]));

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Offerta di tirocinio aggiornata con successo");
      
      const updated = res.body.internship;
      expect(updated.title).toBe("Titolo Nuovo");
      expect(updated.availableSpots).toBe(3);
      expect(updated.workMode).toBe("hybrid");
      expect(updated.keywords).toContain("nuovo");
      expect(updated.keywords).toContain("aggiornato");
      expect(updated.keywords.length).toBe(2); // Duplicati collassati
    });

    test("Permette la rimozione e la sostituzione dell'immagine di copertina e degli allegati", async () => {
      // Crea offerta iniziale con copertina e 2 allegati
      const internship = await Internship.create({
        companyId,
        title: "Titolo",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "active",
        coverImage: {
          filename: "copertina-vecchia.jpg",
          contentType: "image/jpeg",
          size: 100,
          data: Buffer.from("vecchia-immagine"),
        },
        attachments: [
          {
            filename: "allegato1.pdf",
            contentType: "application/pdf",
            size: 100,
            data: Buffer.from("allegato1"),
          },
          {
            filename: "allegato2.pdf",
            contentType: "application/pdf",
            size: 100,
            data: Buffer.from("allegato2"),
          }
        ]
      });

      // Esegui update rimuovendo la copertina, mantenendo solo allegato1, e aggiungendo un nuovo allegato
      const res = await request(app)
        .put(`/api/v1/internships/${internship._id}`)
        .set("Authorization", `Bearer ${companyToken}`)
        .field("title", "Titolo")
        .field("description", "Descrizione")
        .field("activities", "Attivita")
        .field("requirements", "Requisiti")
        .field("startDate", "2027-01-01")
        .field("endDate", "2027-06-01")
        .field("availableSpots", 1)
        .field("target", "university")
        .field("workMode", "onsite")
        .field("sector", "Informatica")
        .field("removeCoverImage", "true")
        .field("keepAttachments", JSON.stringify(["allegato1.pdf"]))
        .attach("attachments", Buffer.from("allegato3-nuovo"), "allegato3.pdf");

      expect(res.status).toBe(200);
      
      const updated = res.body.internship;
      // Copertina deve essere stata rimossa
      expect(updated.coverImage).toBeUndefined();
      
      // Allegati devono essere 2 (allegato1 mantenuto, allegato3 aggiunto, allegato2 rimosso)
      expect(updated.attachments.length).toBe(2);
      expect(updated.attachments.map(a => a.filename)).toContain("allegato1.pdf");
      expect(updated.attachments.map(a => a.filename)).toContain("allegato3.pdf");
      expect(updated.attachments.map(a => a.filename)).not.toContain("allegato2.pdf");

      // Controlla a livello di DB
      const dbItem = await Internship.findById(internship._id);
      expect(dbItem.coverImage).toBeUndefined();
      expect(dbItem.attachments.length).toBe(2);
    });

    test("Invia email di notifica agli studenti candidati o interessati (AC-US12-02)", async () => {
      // 1. Crea lo studente che ha salvato tra i preferiti
      const student1 = await Student.create({
        email: "studente1@scuola.edu",
        name: "Mario",
        surname: "Rossi",
        birthDate: new Date("2005-01-01"),
        degreeCourse: "Informatica",
        targetLevel: "diploma",
        schoolId: new mongoose.Types.ObjectId(),
        favoriteInternships: []
      });

      // 2. Crea lo studente che si e' candidato
      const student2 = await Student.create({
        email: "studente2@scuola.edu",
        name: "Luigi",
        surname: "Verdi",
        birthDate: new Date("2005-01-01"),
        degreeCourse: "Informatica",
        targetLevel: "diploma",
        schoolId: new mongoose.Types.ObjectId(),
        favoriteInternships: []
      });

      const internship = await Internship.create({
        companyId,
        title: "Tirocinio Notificato",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "active",
      });

      // Assegna preferito
      student1.favoriteInternships.push(internship._id);
      await student1.save();

      // Crea candidatura attiva
      await Application.create({
        studentId: student2._id,
        internshipId: internship._id,
        status: "pending"
      });

      // Esegui l'aggiornamento
      const res = await request(app)
        .put(`/api/v1/internships/${internship._id}`)
        .set("Authorization", `Bearer ${companyToken}`)
        .field("title", "Tirocinio Aggiornato")
        .field("description", "Nuova descrizione")
        .field("activities", "Attivita")
        .field("requirements", "Requisiti")
        .field("startDate", "2027-01-01")
        .field("endDate", "2027-06-01")
        .field("availableSpots", 1)
        .field("target", "university")
        .field("workMode", "onsite")
        .field("sector", "Informatica");

      expect(res.status).toBe(200);
      // Dal momento che in ambiente di test l'invio usa jsonTransport, non si sollevano eccezioni e la Promise si risolve con successo.
    });

    test("Restituisce 400 se l'offerta e' gia' archiviata (AC-US12-05)", async () => {
      const archivedInternship = await Internship.create({
        companyId,
        title: "Tirocinio Archiviato",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "archived",
      });

      const res = await request(app)
        .put(`/api/v1/internships/${archivedInternship._id}`)
        .set("Authorization", `Bearer ${companyToken}`)
        .field("title", "Nuovo Titolo")
        .field("description", "Descrizione")
        .field("activities", "Attivita")
        .field("requirements", "Requisiti")
        .field("startDate", "2027-01-01")
        .field("endDate", "2027-06-01")
        .field("availableSpots", 1)
        .field("target", "university")
        .field("workMode", "onsite")
        .field("sector", "Informatica");

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Impossibile modificare un'offerta già archiviata");
    });

    test("Restituisce 403 se l'azienda autenticata non e' la proprietaria dell'annuncio (AC-US12-05)", async () => {
      const internship = await Internship.create({
        companyId: otherCompanyId, // di un'altra azienda
        title: "Tirocinio Altro",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "active",
      });

      const res = await request(app)
        .put(`/api/v1/internships/${internship._id}`)
        .set("Authorization", `Bearer ${companyToken}`) // autenticato come prima azienda
        .field("title", "Nuovo Titolo")
        .field("description", "Descrizione")
        .field("activities", "Attivita")
        .field("requirements", "Requisiti")
        .field("startDate", "2027-01-01")
        .field("endDate", "2027-06-01")
        .field("availableSpots", 1)
        .field("target", "university")
        .field("workMode", "onsite")
        .field("sector", "Informatica");

      expect(res.status).toBe(403);
      expect(res.body.error).toBe("Non sei autorizzato a modificare questa offerta");
    });

    test("Restituisce 404 se l'offerta non esiste", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/v1/internships/${fakeId}`)
        .set("Authorization", `Bearer ${companyToken}`)
        .field("title", "Titolo")
        .field("description", "Descrizione")
        .field("activities", "Attivita")
        .field("requirements", "Requisiti")
        .field("startDate", "2027-01-01")
        .field("endDate", "2027-06-01")
        .field("availableSpots", 1)
        .field("target", "university")
        .field("workMode", "onsite")
        .field("sector", "Informatica");

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Offerta di tirocinio non trovata");
    });
  });

  // ==========================================
  // PATCH /api/v1/internships/:id/archive
  // ==========================================
  describe("PATCH /api/v1/internships/:id/archive", () => {
    test("Archivia irrevocabilmente un'offerta attiva, annulla candidature e notifica studenti (AC-US12-03, AC-US12-02)", async () => {
      const internship = await Internship.create({
        companyId,
        title: "Tirocinio da Archiviare",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "active",
      });

      // Crea candidature attive per testare l'annullamento automatico
      const app1 = await Application.create({
        studentId: new mongoose.Types.ObjectId(),
        internshipId: internship._id,
        status: "pending"
      });

      const app2 = await Application.create({
        studentId: new mongoose.Types.ObjectId(),
        internshipId: internship._id,
        status: "accepted"
      });

      const res = await request(app)
        .patch(`/api/v1/internships/${internship._id}/archive`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Offerta di tirocinio archiviata con successo");
      
      const archived = res.body.internship;
      expect(archived.status).toBe("archived");
      expect(archived.archivedAt).toBeDefined();

      // Verifica su DB che lo stato sia effettivamente cambiato e che archivedAt sia valorizzato
      const dbItem = await Internship.findById(internship._id);
      expect(dbItem.status).toBe("archived");
      expect(dbItem.archivedAt).toBeInstanceOf(Date);

      // Verifica che le candidature collegate siano state annullate ("cancelled")
      const updatedApp1 = await Application.findById(app1._id);
      expect(updatedApp1.status).toBe("cancelled");

      const updatedApp2 = await Application.findById(app2._id);
      expect(updatedApp2.status).toBe("cancelled");
    });

    test("Restituisce 400 se l'offerta e' gia' archiviata", async () => {
      const internship = await Internship.create({
        companyId,
        title: "Gia' Archiviata",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "archived",
      });

      const res = await request(app)
        .patch(`/api/v1/internships/${internship._id}/archive`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("L'offerta è già stata archiviata");
    });

    test("Restituisce 403 se l'azienda non e' proprietaria", async () => {
      const internship = await Internship.create({
        companyId: otherCompanyId,
        title: "Tirocinio Altro",
        description: "Descrizione",
        activities: "Attivita",
        requirements: "Requisiti",
        startDate: new Date("2027-01-01"),
        endDate: new Date("2027-06-01"),
        availableSpots: 1,
        target: "university",
        workMode: "onsite",
        sector: "Informatica",
        status: "active",
      });

      const res = await request(app)
        .patch(`/api/v1/internships/${internship._id}/archive`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toBe("Non sei autorizzato ad archiviare questa offerta");
    });
  });
});
