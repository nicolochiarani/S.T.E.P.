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

describe("US-13 – Gestione e approvazione digitale delle candidature", () => {
  let internship;
  let otherInternship;
  let student;
  let school;
  let application;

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

    // 3. Seed Internship (Company 1)
    internship = await Internship.create({
      companyId: companyId,
      title: "Sviluppatore Node.js",
      description: "Descrizione offerta",
      activities: "Attività del tirocinio",
      requirements: "Competenze di programmazione",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 1,
      target: "university",
      workMode: "hybrid",
      sector: "Informatica",
      status: "active",
    });

    // Seed Internship (Company 2)
    otherInternship = await Internship.create({
      companyId: otherCompanyId,
      title: "UI/UX Designer",
      description: "Descrizione offerta",
      activities: "Attività di design",
      requirements: "Competenze figma",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      target: "both",
      workMode: "remote",
      sector: "Design",
      status: "active",
    });

    // 4. Seed Application (for Internship 1)
    application = await Application.create({
      studentId: student._id,
      internshipId: internship._id,
      schoolId: school._id,
      cv: {
        filename: "cv_mario_rossi.pdf",
        contentType: "application/pdf",
        size: 1024,
        data: Buffer.from("fake pdf content cv"),
      },
      coverLetter: {
        filename: "lettera_motivazione.pdf",
        contentType: "application/pdf",
        size: 512,
        data: Buffer.from("fake pdf content cover letter"),
      },
      extraAttachments: [
        {
          filename: "certificato_inglese.pdf",
          contentType: "application/pdf",
          size: 2048,
          data: Buffer.from("fake pdf content extra"),
        },
      ],
      status: "pending",
      statusHistory: [
        {
          status: "pending",
          changedAt: new Date(),
          changedBy: student._id,
          role: "student",
        },
      ],
    });
  });

  // =========================================================================
  // GET /api/v1/internships/:internshipId/applications
  // =========================================================================
  describe("GET /api/v1/internships/:internshipId/applications", () => {
    test("200: Restituisce l'elenco delle candidature per l'azienda proprietaria", async () => {
      const res = await request(app)
        .get(`/api/v1/internships/${internship._id}/applications`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].studentName).toBe("Mario");
      expect(res.body[0].studentSurname).toBe("Rossi");
      expect(res.body[0].internshipTitle).toBe("Sviluppatore Node.js");
    });

    test("401: Errore se non autenticato", async () => {
      const res = await request(app).get(`/api/v1/internships/${internship._id}/applications`);
      expect(res.status).toBe(401);
    });

    test("403: Errore se autenticato come altra azienda (non proprietaria)", async () => {
      const res = await request(app)
        .get(`/api/v1/internships/${internship._id}/applications`)
        .set("Authorization", `Bearer ${otherCompanyToken}`);
      expect(res.status).toBe(403);
    });

    test("404: Errore se l'offerta non esiste", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/v1/internships/${fakeId}/applications`)
        .set("Authorization", `Bearer ${companyToken}`);
      expect(res.status).toBe(404);
    });
  });

  // =========================================================================
  // GET /api/v1/applications/awaiting-school
  // =========================================================================
  describe("GET /api/v1/applications/awaiting-school", () => {
    test("200: Restituisce solo le candidature in stato awaiting_school della propria azienda", async () => {
      // Imposta candidatura in awaiting_school
      application.status = "awaiting_school";
      await application.save();

      const res = await request(app)
        .get("/api/v1/applications/awaiting-school")
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].status).toBe("awaiting_school");
    });

    test("200: Restituisce array vuoto se non ci sono candidature awaiting_school", async () => {
      const res = await request(app)
        .get("/api/v1/applications/awaiting-school")
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(0);
    });

    test("403: Errore se ruolo diverso da Company (es. Student)", async () => {
      const res = await request(app)
        .get("/api/v1/applications/awaiting-school")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(403);
    });
  });

  // =========================================================================
  // GET /api/v1/applications/:id
  // =========================================================================
  describe("GET /api/v1/applications/:id", () => {
    test("200: Restituisce il dettaglio della candidatura con dati completi", async () => {
      const res = await request(app)
        .get(`/api/v1/applications/${application._id}`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.studentName).toBe("Mario");
      expect(res.body.studentSurname).toBe("Rossi");
      expect(res.body.email).toBe("mario.rossi@itismarconi.edu");
      expect(res.body.cv.filename).toBe("cv_mario_rossi.pdf");
      expect(res.body.coverLetter.filename).toBe("lettera_motivazione.pdf");
      expect(res.body.extraAttachments[0].filename).toBe("certificato_inglese.pdf");
    });

    test("403: Errore se azienda non proprietaria dell'offerta collegata", async () => {
      const res = await request(app)
        .get(`/api/v1/applications/${application._id}`)
        .set("Authorization", `Bearer ${otherCompanyToken}`);
      expect(res.status).toBe(403);
    });

    test("404: Errore se la candidatura non esiste", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/v1/applications/${fakeId}`)
        .set("Authorization", `Bearer ${companyToken}`);
      expect(res.status).toBe(404);
    });
  });

  // =========================================================================
  // GET /api/v1/applications/:id/documents/:docType
  // =========================================================================
  describe("GET /api/v1/applications/:id/documents/:docType", () => {
    test("200: Restituisce il file PDF del curriculum vitae", async () => {
      const res = await request(app)
        .get(`/api/v1/applications/${application._id}/documents/cv`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toBe("application/pdf");
      expect(res.headers["content-disposition"]).toContain('inline; filename="cv_mario_rossi.pdf"');
      expect(res.body.toString()).toBe("fake pdf content cv");
    });

    test("200: Restituisce l'allegato extra tramite query parameter index", async () => {
      const res = await request(app)
        .get(`/api/v1/applications/${application._id}/documents/extraAttachments?index=0`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toBe("application/pdf");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="certificato_inglese.pdf"');
      expect(res.body.toString()).toBe("fake pdf content extra");
    });

    test("404: Errore se l'allegato extra ad un determinato indice non esiste", async () => {
      const res = await request(app)
        .get(`/api/v1/applications/${application._id}/documents/extraAttachments?index=9`)
        .set("Authorization", `Bearer ${companyToken}`);
      expect(res.status).toBe(404);
    });

    test("403: Errore se azienda non proprietaria", async () => {
      const res = await request(app)
        .get(`/api/v1/applications/${application._id}/documents/cv`)
        .set("Authorization", `Bearer ${otherCompanyToken}`);
      expect(res.status).toBe(403);
    });
  });

  // =========================================================================
  // PATCH /api/v1/applications/:id/pre-accept
  // =========================================================================
  describe("PATCH /api/v1/applications/:id/pre-accept", () => {
    test("200: Pre-accetta la candidatura, riduce i posti disponibili e registra lo storico", async () => {
      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/pre-accept`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Candidatura pre-accettata con successo");
      expect(res.body.application.status).toBe("awaiting_school");

      // Verifica riduzione spots su Internship
      const updatedInternship = await Internship.findById(internship._id);
      expect(updatedInternship.availableSpots).toBe(0);

      // Verifica statusHistory nell'applicazione
      const updatedApplication = await Application.findById(application._id);
      expect(updatedApplication.status).toBe("awaiting_school");
      expect(updatedApplication.statusHistory.length).toBe(2);
      expect(updatedApplication.statusHistory[1].status).toBe("awaiting_school");
      expect(updatedApplication.statusHistory[1].role).toBe("company");
    });

    test("400: Errore se la candidatura non è in stato pending", async () => {
      application.status = "awaiting_school";
      await application.save();

      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/pre-accept`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("La candidatura deve essere in stato pending");
    });

    test("400: Errore se i posti dell'offerta sono esauriti", async () => {
      internship.availableSpots = 0;
      await internship.save();

      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/pre-accept`)
        .set("Authorization", `Bearer ${companyToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Posti disponibili esauriti per questa offerta");
    });

    test("403: Errore se azienda non proprietaria dell'offerta", async () => {
      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/pre-accept`)
        .set("Authorization", `Bearer ${otherCompanyToken}`);
      expect(res.status).toBe(403);
    });
  });

  // =========================================================================
  // PATCH /api/v1/applications/:id/reject
  // =========================================================================
  describe("PATCH /api/v1/applications/:id/reject", () => {
    test("200: Rifiuta la candidatura con motivazione ed imposta lo stato su rejected", async () => {
      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/reject`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({
          rejectionReason: "Il profilo non corrisponde ai requisiti minimi",
        });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Candidatura rifiutata con successo");
      expect(res.body.application.status).toBe("rejected");
      expect(res.body.application.rejectionReason).toBe("Il profilo non corrisponde ai requisiti minimi");

      const updatedApplication = await Application.findById(application._id);
      expect(updatedApplication.status).toBe("rejected");
      expect(updatedApplication.rejectionReason).toBe("Il profilo non corrisponde ai requisiti minimi");
      expect(updatedApplication.statusHistory[1].status).toBe("rejected");
    });

    test("200: Rifiuta la candidatura senza motivazione", async () => {
      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/reject`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({});

      expect(res.status).toBe(200);
      expect(res.body.application.status).toBe("rejected");
      expect(res.body.application.rejectionReason).toBeUndefined();
    });

    test("400: Errore se la candidatura non è in stato pending", async () => {
      application.status = "rejected";
      await application.save();

      const res = await request(app)
        .patch(`/api/v1/applications/${application._id}/reject`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("La candidatura deve essere in stato pending");
    });
  });
});
