import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Internship } from "../../src/models/internship.js";
import { Company } from "../../src/models/company.js";
import { Student } from "../../src/models/student.js";
import { School } from "../../src/models/school.js";
import { Application } from "../../src/models/application.js";
import { signToken } from "../../src/utils/crypto.js";

let mongoServer;
let companyToken;
let otherCompanyToken;
let studentToken;

const companyId = "60c72b2f9b1d8b2d88f34e5b";
const otherCompanyId = "60c72b2f9b1d8b2d88f34e5d";
const schoolId = "60c72b2f9b1d8b2d88f34e5a";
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
  await School.deleteMany({});
  await Application.deleteMany({});
});

describe("US-14 – Valutazione finale obbligatoria e rilascio feedback", () => {
  let internshipPast;
  let internshipFuture;
  let otherCompanyInternship;
  let student;
  let school;
  let applicationActivePast;
  let applicationActiveFuture;
  let applicationPendingPast;

  beforeEach(async () => {
    // 1. Seed School
    school = await School.create({
      _id: schoolId,
      vatNumber: "12345678901",
      name: "ITIS Marconi",
      schoolType: "superiore",
      domain: "itismarconi.edu",
      email: "presidenza@itismarconi.edu",
      passwordHash: "hash",
      role: "school",
    });

    // 2. Seed Student
    student = await Student.create({
      _id: studentId,
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2002-05-14"),
      degreeCourse: "Informatica",
      targetLevel: "diploma",
      schoolId: school._id,
      role: "student",
    });

    // 3. Seed Internship - Past end date (can complete)
    internshipPast = await Internship.create({
      companyId: companyId,
      title: "Sviluppatore Node.js (Finito)",
      description: "Descrizione offerta",
      activities: "Attività del tirocinio",
      requirements: "Competenze di programmazione",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2026-11-30"), // Passed end date
      availableSpots: 1,
      target: "university",
      workMode: "hybrid",
      sector: "Informatica",
      status: "active",
    });

    // 4. Seed Internship - Future end date (cannot complete yet)
    internshipFuture = await Internship.create({
      companyId: companyId,
      title: "Sviluppatore Web (In Corso)",
      description: "Descrizione offerta",
      activities: "Attività del tirocinio",
      requirements: "Competenze di programmazione",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2027-12-31"), // Future end date
      availableSpots: 1,
      target: "university",
      workMode: "hybrid",
      sector: "Informatica",
      status: "active",
    });

    // 5. Seed Internship - Other Company
    otherCompanyInternship = await Internship.create({
      companyId: otherCompanyId,
      title: "UI/UX Designer",
      description: "Descrizione offerta",
      activities: "Attività di design",
      requirements: "Competenze figma",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2026-11-30"),
      availableSpots: 2,
      target: "both",
      workMode: "remote",
      sector: "Design",
      status: "active",
    });

    // 6. Seed Application - Active, Past end date (can complete)
    applicationActivePast = await Application.create({
      studentId: student._id,
      internshipId: internshipPast._id,
      schoolId: school._id,
      status: "active",
      statusHistory: [
        {
          status: "pending",
          changedAt: new Date("2026-08-15"),
          changedBy: student._id,
          role: "student",
        },
        {
          status: "active",
          changedAt: new Date("2026-09-01"),
          changedBy: school._id,
          role: "school",
        },
      ],
    });

    // 7. Seed Application - Active, Future end date (cannot complete yet)
    applicationActiveFuture = await Application.create({
      studentId: student._id,
      internshipId: internshipFuture._id,
      schoolId: school._id,
      status: "active",
      statusHistory: [
        {
          status: "pending",
          changedAt: new Date("2026-08-15"),
          changedBy: student._id,
          role: "student",
        },
        {
          status: "active",
          changedAt: new Date("2026-09-01"),
          changedBy: school._id,
          role: "school",
        },
      ],
    });

    // 8. Seed Application - Pending (cannot complete)
    applicationPendingPast = await Application.create({
      studentId: student._id,
      internshipId: internshipPast._id,
      schoolId: school._id,
      status: "pending",
      statusHistory: [
        {
          status: "pending",
          changedAt: new Date("2026-08-15"),
          changedBy: student._id,
          role: "student",
        },
      ],
    });
  });

  // =========================================================================
  // GET /api/v1/applications/active
  // =========================================================================
  describe("GET /api/v1/applications/active", () => {
    test("200: Restituisce l'elenco dei tirocini attivi associati all'azienda autenticata", async () => {
      const res = await request(app)
        .get("/api/v1/applications/active")
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2); // Sia applicationActivePast che applicationActiveFuture

      // Verifica dei dati ritornati
      const pastApp = res.body.find((item) => item.id === applicationActivePast._id.toString());
      expect(pastApp).toBeDefined();
      expect(pastApp.studentName).toBe("Mario");
      expect(pastApp.studentSurname).toBe("Rossi");
      expect(pastApp.internshipTitle).toBe("Sviluppatore Node.js (Finito)");
      expect(pastApp.canComplete).toBe(true); // endDate passata

      const futureApp = res.body.find((item) => item.id === applicationActiveFuture._id.toString());
      expect(futureApp).toBeDefined();
      expect(futureApp.canComplete).toBe(false); // endDate futura
    });

    test("401: Errore se non autenticato", async () => {
      const res = await request(app).get("/api/v1/applications/active");
      expect(res.status).toBe(401);
    });

    test("403: Errore se autenticato con ruolo non Company (es. studente)", async () => {
      const res = await request(app)
        .get("/api/v1/applications/active")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(403);
    });
  });

  // =========================================================================
  // POST /api/v1/applications/:id/complete
  // =========================================================================
  describe("POST /api/v1/applications/:id/complete", () => {
    const validPayload = {
      evaluation: {
        punctuality: 4,
        reliability: 3,
        technicalSkills: 4,
        autonomy: 3,
        teamwork: 4,
        communication: 3,
      },
      feedback: "Studente eccezionale, ha superato ogni aspettativa svolgendo i compiti con serietà e precisione.",
    };

    test("200: Conclude con successo il tirocinio con i dati completi ed endDate passata", async () => {
      const res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send(validPayload);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("completed");
      expect(res.body.feedback).toBe(validPayload.feedback);
      expect(res.body.evaluation).toEqual(validPayload.evaluation);
      expect(res.body.certificateUnlocked).toBe(true);
      expect(res.body.completedAt).toBeDefined();

      // Verifica persistenza sul database
      const dbApp = await Application.findById(applicationActivePast._id);
      expect(dbApp.status).toBe("completed");
      expect(dbApp.feedback).toBe(validPayload.feedback);
      expect(dbApp.evaluation.punctuality).toBe(4);
      expect(dbApp.certificateUnlocked).toBe(true);
      expect(dbApp.completedAt).toBeDefined();

      // Verifica storico stati (statusHistory)
      expect(dbApp.statusHistory.length).toBe(3);
      expect(dbApp.statusHistory[2].status).toBe("completed");
      expect(dbApp.statusHistory[2].role).toBe("company");
    });

    test("400: Errore se la data di fine prevista (endDate) non è ancora stata raggiunta", async () => {
      const res = await request(app)
        .post(`/api/v1/applications/${applicationActiveFuture._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send(validPayload);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("La data di fine del tirocinio non è ancora stata raggiunta");
    });

    test("400: Errore se il tirocinio non è in stato active", async () => {
      const res = await request(app)
        .post(`/api/v1/applications/${applicationPendingPast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send(validPayload);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Il tirocinio non è in stato active");
    });

    test("400: Errore se il feedback è mancante, vuoto o troppo lungo (>1500 caratteri)", async () => {
      // Feedback mancante
      let res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({
          ...validPayload,
          feedback: "",
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Il feedback è obbligatorio");

      // Feedback troppo lungo
      const longFeedback = "a".repeat(1501);
      res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({
          ...validPayload,
          feedback: longFeedback,
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Il feedback non può superare i 1500 caratteri");
    });

    test("400: Errore se la scheda di valutazione è incompleta o ha valori fuori dal range 1-4", async () => {
      // Scheda mancante
      let res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({
          feedback: "Ottimo studente",
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("La scheda di valutazione è obbligatoria");

      // Valore fuori range (es. 5)
      res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({
          ...validPayload,
          evaluation: {
            ...validPayload.evaluation,
            punctuality: 5,
          },
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("valori fuori dall'intervallo 1-4");

      // Valore decimale o non intero
      res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({
          ...validPayload,
          evaluation: {
            ...validPayload.evaluation,
            punctuality: 2.5,
          },
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("valori fuori dall'intervallo 1-4");
    });

    test("401: Errore se non autenticato", async () => {
      const res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .send(validPayload);
      expect(res.status).toBe(401);
    });

    test("403: Errore se l'azienda non è la proprietaria dell'offerta collegata", async () => {
      const res = await request(app)
        .post(`/api/v1/applications/${applicationActivePast._id}/complete`)
        .set("Authorization", `Bearer ${otherCompanyToken}`)
        .send(validPayload);
      expect(res.status).toBe(403);
      expect(res.body.error).toContain("non proprietario dell'offerta");
    });

    test("404: Errore se la candidatura non esiste", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/v1/applications/${fakeId}/complete`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send(validPayload);
      expect(res.status).toBe(404);
    });
  });
});
