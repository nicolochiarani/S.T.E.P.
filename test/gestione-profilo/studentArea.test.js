import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Student } from "../../src/models/student.js";
import { School } from "../../src/models/school.js";
import { Company } from "../../src/models/company.js";
import { Internship } from "../../src/models/internship.js";
import { Application } from "../../src/models/application.js";
import { SchoolDocument } from "../../src/models/schoolDocument.js";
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
  await SchoolDocument.deleteMany({});
  await Application.deleteMany({});
  await Internship.deleteMany({});
  await Student.deleteMany({});
  await Company.deleteMany({});
  await School.deleteMany({});
});

describe("US-06 – Area Personale Studente Integration Tests [INT]", () => {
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

    const otherSchool = await School.create({
      vatNumber: "98765432101",
      name: "Liceo Da Vinci",
      schoolType: "superiore",
      domain: "davinci.edu",
      email: "info@davinci.edu",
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
      activities: "Sviluppo componenti e test",
      requirements: "Basi di JS e CSS",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2026-12-01"),
      availableSpots: 3,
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
      activities: "Query SQL e dashboard",
      requirements: "Basi SQL",
      startDate: new Date("2026-10-01"),
      endDate: new Date("2026-12-31"),
      availableSpots: 2,
      target: "university",
      workMode: "remote",
      sector: "Data",
      keywords: ["sql", "data"],
      status: "active",
    });

    const internship3 = await Internship.create({
      companyId: company._id,
      title: "Sviluppatore Backend Node.js",
      description: "Tirocinio concluso con successo",
      activities: "Sviluppo API REST",
      requirements: "Basi di Node.js",
      startDate: new Date("2026-02-01"),
      endDate: new Date("2026-05-30"),
      availableSpots: 1,
      target: "both",
      workMode: "onsite",
      sector: "Informatica",
      keywords: ["node", "api"],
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
      favoriteInternships: [internship1._id, internship2._id],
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
      otherSchool,
      company,
      internship1,
      internship2,
      internship3,
      student,
      studentToken,
      companyToken,
      schoolToken,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. GET /api/v1/students/me
  // ---------------------------------------------------------------------------
  describe("GET /api/v1/students/me [INT]", () => {
    test("restituisce 200 con i dati di profilo e scuola associata, escludendo passwordHash", async () => {
      const { student, school, studentToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("student");
      expect(res.body).toHaveProperty("school");

      // Verifica dati studente
      expect(res.body.student.id).toBe(student._id.toString());
      expect(res.body.student.name).toBe("Mario");
      expect(res.body.student.surname).toBe("Rossi");
      expect(res.body.student.email).toBe("mario.rossi@itismarconi.edu");
      expect(res.body.student.degreeCourse).toBe("Informatica e Telecomunicazioni");
      expect(res.body.student.targetLevel).toBe("diploma");
      expect(res.body.student.schoolId).toBe(school._id.toString());
      expect(res.body.student.role).toBe("student");
      expect(res.body.student.passwordHash).toBeUndefined();

      // Verifica dati scuola
      expect(res.body.school.id).toBe(school._id.toString());
      expect(res.body.school.name).toBe("ITIS Marconi");
      expect(res.body.school.schoolType).toBe("superiore");
      expect(res.body.school.domain).toBe("itismarconi.edu");
      expect(res.body.school.passwordHash).toBeUndefined();
    });

    test("restituisce 404 se lo studente associato al token non esiste più nel database", async () => {
      const fakeToken = signToken({
        id: new mongoose.Types.ObjectId().toString(),
        email: "non.esistente@scuola.it",
        role: "student",
      });

      const res = await request(app)
        .get("/api/v1/students/me")
        .set("Authorization", `Bearer ${fakeToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Studente non trovato");
    });

    test("restituisce 404 se la scuola associata a schoolId non esiste nel database", async () => {
      const orphanStudent = await Student.create({
        email: "orfano@scuola.it",
        name: "Luigi",
        surname: "Verdi",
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
        .get("/api/v1/students/me")
        .set("Authorization", `Bearer ${orphanToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Scuola associata non trovata");
    });
  });

  // ---------------------------------------------------------------------------
  // 2. GET /api/v1/students/me/favorites & DELETE
  // ---------------------------------------------------------------------------
  describe("GET & DELETE /api/v1/students/me/favorites (AC-US06-01) [INT]", () => {
    test("GET restituisce 200 con la lista dei preferiti nell'ordine di salvataggio", async () => {
      const { internship1, internship2, studentToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/favorites")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(2);

      // Ordine di conservazione
      expect(res.body[0].id).toBe(internship1._id.toString());
      expect(res.body[0].title).toBe("Sviluppatore Frontend Vue");
      expect(res.body[0].companyName).toBe("TechNova S.r.l.");
      expect(res.body[0].availableSpots).toBe(3);

      expect(res.body[1].id).toBe(internship2._id.toString());
      expect(res.body[1].title).toBe("Assistente Data Analyst");
    });

    test("GET restituisce 200 con array vuoto se lo studente non ha preferiti", async () => {
      const { school, studentToken } = await createFixtures();
      await Student.updateOne(
        { email: "mario.rossi@itismarconi.edu" },
        { $set: { favoriteInternships: [] } }
      );

      const res = await request(app)
        .get("/api/v1/students/me/favorites")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(0);
    });

    test("DELETE rimuove l'offerta dai preferiti e restituisce 200 con la lista aggiornata", async () => {
      const { internship1, internship2, student, studentToken } = await createFixtures();

      const res = await request(app)
        .delete(`/api/v1/students/me/favorites/${internship1._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("message", "Offerta rimossa dai preferiti");
      expect(Array.isArray(res.body.favorites)).toBe(true);
      expect(res.body.favorites).toHaveLength(1);
      expect(res.body.favorites[0].id).toBe(internship2._id.toString());

      // Verifica persistenza su database
      const updatedStudent = await Student.findById(student._id);
      expect(updatedStudent.favoriteInternships.map((id) => id.toString())).not.toContain(
        internship1._id.toString()
      );
    });

    test("DELETE alla seconda invocazione della stessa offerta restituisce 404", async () => {
      const { internship1, studentToken } = await createFixtures();

      // Prima rimozione (successo)
      await request(app)
        .delete(`/api/v1/students/me/favorites/${internship1._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      // Seconda rimozione (non più nei preferiti)
      const res = await request(app)
        .delete(`/api/v1/students/me/favorites/${internship1._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Offerta non presente nei preferiti");
    });

    test("DELETE restituisce 404 se l'identificativo offerta è inesistente o non valido", async () => {
      const { studentToken } = await createFixtures();

      const resInvalid = await request(app)
        .delete("/api/v1/students/me/favorites/id-non-valido")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(resInvalid.status).toBe(404);

      const resNonExistent = await request(app)
        .delete(`/api/v1/students/me/favorites/${new mongoose.Types.ObjectId()}`)
        .set("Authorization", `Bearer ${studentToken}`);
      expect(resNonExistent.status).toBe(404);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. GET /api/v1/students/me/applications & experiences
  // ---------------------------------------------------------------------------
  describe("GET /api/v1/students/me/applications & experiences (AC-US06-02) [INT]", () => {
    test("GET /applications restituisce 200 con le candidature ordinate dalla più recente", async () => {
      const { student, school, internship1, internship2, studentToken } =
        await createFixtures();

      const date1 = new Date("2026-08-10");
      const date2 = new Date("2026-08-20");

      await Application.create([
        {
          studentId: student._id,
          internshipId: internship1._id,
          schoolId: school._id,
          status: "pending",
          createdAt: date1,
        },
        {
          studentId: student._id,
          internshipId: internship2._id,
          schoolId: school._id,
          status: "rejected",
          rejectionReason: "Competenze non sufficienti",
          createdAt: date2,
        },
      ]);

      const res = await request(app)
        .get("/api/v1/students/me/applications")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(2);

      // Ordinamento decrescente (la più recente per prima)
      expect(res.body[0].internshipTitle).toBe("Assistente Data Analyst");
      expect(res.body[0].status).toBe("rejected");
      expect(res.body[0].rejectionReason).toBe("Competenze non sufficienti");

      expect(res.body[1].internshipTitle).toBe("Sviluppatore Frontend Vue");
      expect(res.body[1].status).toBe("pending");
    });

    test("GET /experiences restituisce 200 con le sole candidature completed e relative valutazioni", async () => {
      const { student, school, company, internship1, internship3, studentToken } =
        await createFixtures();

      // Candidatura attiva (non completed)
      await Application.create({
        studentId: student._id,
        internshipId: internship1._id,
        schoolId: school._id,
        status: "active",
      });

      // Candidatura completata
      await Application.create({
        studentId: student._id,
        internshipId: internship3._id,
        schoolId: school._id,
        status: "completed",
        evaluation: {
          punctuality: 4,
          reliability: 4,
          technicalSkills: 3,
          autonomy: 3,
          teamwork: 4,
          communication: 3,
        },
        feedback: "Ottimo lavoro e grande proattività",
        certificateUnlocked: true,
        completedAt: new Date("2026-06-01"),
      });

      const res = await request(app)
        .get("/api/v1/students/me/experiences")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);

      const exp = res.body[0];
      expect(exp.internshipTitle).toBe("Sviluppatore Backend Node.js");
      expect(exp.companyName).toBe("TechNova S.r.l.");
      expect(exp.feedback).toBe("Ottimo lavoro e grande proattività");
      expect(exp.certificateUnlocked).toBe(true);
      expect(exp.evaluation).toEqual({
        punctuality: 4,
        reliability: 4,
        technicalSkills: 3,
        autonomy: 3,
        teamwork: 4,
        communication: 3,
      });
    });

    test("GET /experiences restituisce array vuoto se lo studente non ha tirocini conclusi", async () => {
      const { studentToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/experiences")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(0);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. GET /api/v1/students/me/school-documents
  // ---------------------------------------------------------------------------
  describe("GET /api/v1/students/me/school-documents (AC-US06-03) [INT]", () => {
    test("restituisce 200 con i soli documenti attivi della scuola dello studente escludendo fileData", async () => {
      const { school, otherSchool, studentToken } = await createFixtures();

      const fileBuffer = Buffer.from("Contenuto binario dimostrativo");

      // Documento attivo per la scuola dello studente
      await SchoolDocument.create({
        schoolId: school._id,
        title: "Convenzione PCTO",
        description: "Schema convenzione",
        fileName: "convenzione.pdf",
        mimeType: "application/pdf",
        fileSize: fileBuffer.length,
        fileData: fileBuffer,
        active: true,
      });

      // Documento inattivo per la scuola dello studente
      await SchoolDocument.create({
        schoolId: school._id,
        title: "Regolamento vecchio",
        fileName: "vecchio.pdf",
        mimeType: "application/pdf",
        fileSize: fileBuffer.length,
        fileData: fileBuffer,
        active: false,
      });

      // Documento attivo di un'ALTRA scuola
      await SchoolDocument.create({
        schoolId: otherSchool._id,
        title: "Documento Da Vinci",
        fileName: "davinci.pdf",
        mimeType: "application/pdf",
        fileSize: fileBuffer.length,
        fileData: fileBuffer,
        active: true,
      });

      const res = await request(app)
        .get("/api/v1/students/me/school-documents")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("school");
      expect(res.body.school.name).toBe("ITIS Marconi");
      expect(Array.isArray(res.body.documents)).toBe(true);
      expect(res.body.documents).toHaveLength(1);

      const doc = res.body.documents[0];
      expect(doc.title).toBe("Convenzione PCTO");
      expect(doc.fileName).toBe("convenzione.pdf");
      expect(doc.fileSize).toBe(fileBuffer.length);
      // Verifica esclusione esplicita del Buffer binario
      expect(doc.fileData).toBeUndefined();
    });

    test("restituisce 200 con documents vuoto e messaggio informativo se non ci sono documenti", async () => {
      const { studentToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/school-documents")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.documents)).toBe(true);
      expect(res.body.documents).toHaveLength(0);
      expect(res.body).toHaveProperty("message");
      expect(typeof res.body.message).toBe("string");
      expect(res.body.message.length).toBeGreaterThan(0);
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Sicurezza e Controllo Ruoli
  // ---------------------------------------------------------------------------
  describe("Sicurezza e Controllo Ruoli per l'Area Studente [INT]", () => {
    test("tutti gli endpoint restituiscono 401 in assenza di header Authorization o con token malformato", async () => {
      const endpoints = [
        { method: "get", path: "/api/v1/students/me" },
        { method: "get", path: "/api/v1/students/me/favorites" },
        { method: "delete", path: "/api/v1/students/me/favorites/60c72b2f9b1d8b2d88f34e5d" },
        { method: "get", path: "/api/v1/students/me/applications" },
        { method: "get", path: "/api/v1/students/me/experiences" },
        { method: "get", path: "/api/v1/students/me/school-documents" },
      ];

      for (const ep of endpoints) {
        const resNoHeader = await request(app)[ep.method](ep.path);
        expect(resNoHeader.status).toBe(401);

        const resBadHeader = await request(app)[ep.method](ep.path).set(
          "Authorization",
          "Bearer token-non-valido"
        );
        expect(resBadHeader.status).toBe(401);
      }
    });

    test("tutti gli endpoint restituiscono 403 se invocati con token di ruolo diverso da student (Company o School)", async () => {
      const { companyToken, schoolToken } = await createFixtures();

      const endpoints = [
        { method: "get", path: "/api/v1/students/me" },
        { method: "get", path: "/api/v1/students/me/favorites" },
        { method: "delete", path: "/api/v1/students/me/favorites/60c72b2f9b1d8b2d88f34e5d" },
        { method: "get", path: "/api/v1/students/me/applications" },
        { method: "get", path: "/api/v1/students/me/experiences" },
        { method: "get", path: "/api/v1/students/me/school-documents" },
      ];

      for (const ep of endpoints) {
        const resCompany = await request(app)[ep.method](ep.path).set(
          "Authorization",
          `Bearer ${companyToken}`
        );
        expect(resCompany.status).toBe(403);

        const resSchool = await request(app)[ep.method](ep.path).set(
          "Authorization",
          `Bearer ${schoolToken}`
        );
        expect(resSchool.status).toBe(403);
      }
    });
  });
});
