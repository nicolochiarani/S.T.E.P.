import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Student } from "../../src/models/student.js";
import { School } from "../../src/models/school.js";
import { Company } from "../../src/models/company.js";
import { Internship } from "../../src/models/internship.js";
import { Application } from "../../src/models/application.js";
import { hashPassword, signToken } from "../../src/utils/crypto.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Application.deleteMany({});
  await Internship.deleteMany({});
  await Student.deleteMany({});
  await Company.deleteMany({});
  await School.deleteMany({});
});

describe("US-07 – Download Attestati di Tirocinio Integration Tests [INT]", () => {
  // Helper per predisporre le fixture di base
  async function createFixtures() {
    const passwordHash = await hashPassword("Secret123!");

    const school = await School.create({
      vatNumber: "12345678901",
      name: "ITIS Marconi",
      schoolType: "superiore",
      domain: "itismarconi.edu",
      email: "segreteria@itismarconi.edu",
      passwordHash,
    });

    const company = await Company.create({
      vatNumber: "11223344556",
      name: "TechNova S.r.l.",
      email: "hr@technova.it",
      passwordHash,
    });

    const internship1 = await Internship.create({
      companyId: company._id,
      title: "Sviluppatore Frontend Vue",
      description: "Tirocinio frontend su Vue 3 e Vite",
      activities: "Sviluppo componenti e test unitari",
      requirements: "Basi di JS e CSS",
      startDate: new Date("2026-02-01"),
      endDate: new Date("2026-05-30"),
      availableSpots: 2,
      target: "both",
      workMode: "hybrid",
      sector: "Informatica",
      keywords: ["vue", "javascript"],
      status: "active",
    });

    const internship2 = await Internship.create({
      companyId: company._id,
      title: "Assistente Data Analyst",
      description: "Supporto ad analisi dataset",
      activities: "Query SQL e dashboard analitiche",
      requirements: "Basi SQL",
      startDate: new Date("2025-09-01"),
      endDate: new Date("2025-12-20"),
      availableSpots: 1,
      target: "university",
      workMode: "remote",
      sector: "Data",
      keywords: ["sql", "data"],
      status: "active",
    });

    const student = await Student.create({
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2005-04-12"),
      degreeCourse: "Informatica e Telecomunicazioni",
      targetLevel: "diploma",
      schoolId: school._id,
      role: "student",
      description: "Studente appassionato di sviluppo software.",
    });

    const studentToken = signToken({
      id: student._id.toString(),
      email: student.email,
      role: "student",
    });

    const companyToken = signToken({
      id: company._id.toString(),
      email: company.email,
      role: "company",
    });

    const schoolToken = signToken({
      id: school._id.toString(),
      email: school.email,
      role: "school",
    });

    return {
      school,
      company,
      internship1,
      internship2,
      student,
      studentToken,
      companyToken,
      schoolToken,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. AC-US07-01: Download attestato cumulativo PDF (200 OK)
  // ---------------------------------------------------------------------------
  describe("AC-US07-01 — Download attestato cumulativo PDF [INT]", () => {
    test("restituisce 200 con Buffer PDF, magic bytes %PDF- e Content-Disposition corretta con singolo tirocinio completato", async () => {
      const { student, school, company, internship1, studentToken } = await createFixtures();

      await Application.create({
        studentId: student._id,
        internshipId: internship1._id,
        schoolId: school._id,
        status: "completed",
        certificateUnlocked: true,
        completedAt: new Date("2026-06-01"),
        evaluation: {
          punctuality: 4,
          reliability: 4,
          technicalSkills: 3,
          autonomy: 3,
          teamwork: 4,
          communication: 3,
        },
        feedback: "Studente serio, puntuale e con ottime doti di problem solving.",
      });

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/pdf");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="attestato-tirocini-rossi-mario.pdf"');
      expect(res.headers["content-length"]).toBeDefined();

      // Verifica formato binario del PDF
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      // Magic bytes standard PDF
      const pdfHeader = res.body.subarray(0, 5).toString("ascii");
      expect(pdfHeader).toBe("%PDF-");

      // Chiusura documento PDF standard %%EOF
      const pdfString = res.body.toString("ascii").trim();
      expect(pdfString.endsWith("%%EOF")).toBe(true);
    });

    test("restituisce 200 con attestato cumulativo in presenza di più tirocini completati", async () => {
      const { student, school, internship1, internship2, studentToken } = await createFixtures();

      // Due tirocini completati con successo e attestato sbloccato
      await Application.create([
        {
          studentId: student._id,
          internshipId: internship1._id,
          schoolId: school._id,
          status: "completed",
          certificateUnlocked: true,
          completedAt: new Date("2026-06-01"),
          evaluation: {
            punctuality: 4,
            reliability: 4,
            technicalSkills: 3,
            autonomy: 3,
            teamwork: 4,
            communication: 3,
          },
          feedback: "Ottimo lavoro sul frontend Vue 3.",
        },
        {
          studentId: student._id,
          internshipId: internship2._id,
          schoolId: school._id,
          status: "completed",
          certificateUnlocked: true,
          completedAt: new Date("2025-12-22"),
          evaluation: {
            punctuality: 4,
            reliability: 3,
            technicalSkills: 4,
            autonomy: 4,
            teamwork: 3,
            communication: 4,
          },
          feedback: "Precisione e ottima padronanza di SQL e dashboard.",
        },
      ]);

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/pdf");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="attestato-tirocini-rossi-mario.pdf"');
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      expect(res.body.toString("ascii").trim().endsWith("%%EOF")).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. RNF3: Supporto multilingua (?lang=en e fallback sicuro)
  // ---------------------------------------------------------------------------
  describe("RNF3 — Supporto multilingua attestato (?lang=en e fallback) [INT]", () => {
    test("restituisce 200 con buffer PDF valido impostando parametro query lang=en", async () => {
      const { student, school, internship1, studentToken } = await createFixtures();

      await Application.create({
        studentId: student._id,
        internshipId: internship1._id,
        schoolId: school._id,
        status: "completed",
        certificateUnlocked: true,
        completedAt: new Date("2026-06-01"),
        evaluation: {
          punctuality: 4,
          reliability: 4,
          technicalSkills: 3,
          autonomy: 3,
          teamwork: 4,
          communication: 3,
        },
        feedback: "Outstanding contribution to web development projects.",
      });

      const res = await request(app)
        .get("/api/v1/students/me/certificate?lang=en")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/pdf");
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      expect(res.body.toString("ascii").trim().endsWith("%%EOF")).toBe(true);
    });

    test("restituisce 200 e applica fallback sicuro all'italiano per lingua non supportata (es. ?lang=de)", async () => {
      const { student, school, internship1, studentToken } = await createFixtures();

      await Application.create({
        studentId: student._id,
        internshipId: internship1._id,
        schoolId: school._id,
        status: "completed",
        certificateUnlocked: true,
        completedAt: new Date("2026-06-01"),
        evaluation: {
          punctuality: 4,
          reliability: 4,
          technicalSkills: 3,
          autonomy: 3,
          teamwork: 4,
          communication: 3,
        },
        feedback: "Ottimo lavoro svolto.",
      });

      const res = await request(app)
        .get("/api/v1/students/me/certificate?lang=de")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/pdf");
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AC-US07-02: Blocco download per storico vuoto (400 Bad Request)
  // ---------------------------------------------------------------------------
  describe("AC-US07-02 — Blocco download per storico vuoto [INT]", () => {
    test("restituisce 400 con messaggio di errore se lo studente non ha alcuna candidatura registrata", async () => {
      const { studentToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "Nessun tirocinio completato disponibile per generare l'attestato");
    });

    test("restituisce 400 se lo studente ha solo candidature non completate (pending, active, rejected)", async () => {
      const { student, school, internship1, internship2, studentToken } = await createFixtures();

      await Application.create([
        {
          studentId: student._id,
          internshipId: internship1._id,
          schoolId: school._id,
          status: "pending",
        },
        {
          studentId: student._id,
          internshipId: internship2._id,
          schoolId: school._id,
          status: "active",
        },
      ]);

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "Nessun tirocinio completato disponibile per generare l'attestato");
    });

    test("restituisce 400 se la candidatura è completed ma con certificateUnlocked === false", async () => {
      const { student, school, internship1, studentToken } = await createFixtures();

      await Application.create({
        studentId: student._id,
        internshipId: internship1._id,
        schoolId: school._id,
        status: "completed",
        certificateUnlocked: false,
        completedAt: new Date("2026-06-01"),
      });

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "Nessun tirocinio completato disponibile per generare l'attestato");
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AC-US07-03: Sicurezza, autorizzazioni e gestione risorse mancanti (401, 403, 404)
  // ---------------------------------------------------------------------------
  describe("AC-US07-03 — Sicurezza e controllo accessi [INT]", () => {
    test("restituisce 401 in assenza di header Authorization", async () => {
      const res = await request(app).get("/api/v1/students/me/certificate");
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("error", "Token JWT mancante o non valido");
    });

    test("restituisce 401 con token JWT malformato o non valido", async () => {
      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", "Bearer token-malformato-non-valido");

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("error", "Token JWT mancante o non valido");
    });

    test("restituisce 403 se invocato con token di ruolo diverso da student (es. Company o School)", async () => {
      const { companyToken, schoolToken } = await createFixtures();

      const resCompany = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${companyToken}`);
      expect(resCompany.status).toBe(403);
      expect(resCompany.body.error).toContain("Utente autenticato con ruolo diverso da");

      const resSchool = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${schoolToken}`);
      expect(resSchool.status).toBe(403);
      expect(resSchool.body.error).toContain("Utente autenticato con ruolo diverso da");
    });

    test("restituisce 404 se lo studente associato al token non esiste più nel database", async () => {
      const fakeToken = signToken({
        id: new mongoose.Types.ObjectId().toString(),
        email: "non.esistente@scuola.it",
        role: "student",
      });

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${fakeToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Studente non trovato");
    });

    test("restituisce 404 se la scuola associata a schoolId non esiste nel database", async () => {
      const orphanStudent = await Student.create({
        email: "orfano.test@scuola.it",
        name: "Luigi",
        surname: "Bianchi",
        birthDate: new Date("2005-01-01"),
        degreeCourse: "Elettronica",
        targetLevel: "diploma",
        schoolId: new mongoose.Types.ObjectId(), // Riferimento inesistente
        role: "student",
      });

      const orphanToken = signToken({
        id: orphanStudent._id.toString(),
        email: orphanStudent.email,
        role: "student",
      });

      const res = await request(app)
        .get("/api/v1/students/me/certificate")
        .set("Authorization", `Bearer ${orphanToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Scuola associata non trovata");
    });
  });
});
