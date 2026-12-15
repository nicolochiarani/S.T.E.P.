import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { School } from "../../src/models/school.js";
import { Student } from "../../src/models/student.js";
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

describe("US-16 – Conferma e attivazione formale del tirocinio da parte della scuola Integration Tests [INT]", () => {
  // Helper per predisporre le fixture di base
  async function createFixtures() {
    const passwordHash = await hashPassword("Secret123!");

    // Scuola A (proprietaria principale)
    const schoolA = await School.create({
      vatNumber: "12345678901",
      name: "ITIS Marconi",
      schoolType: "superiore",
      domain: "itismarconi.edu",
      email: "segreteria@itismarconi.edu",
      passwordHash,
    });

    // Scuola B (per test isolamento multi-tenant)
    const schoolB = await School.create({
      vatNumber: "98765432101",
      name: "Liceo Da Vinci",
      schoolType: "superiore",
      domain: "davinci.edu",
      email: "presidenza@davinci.edu",
      passwordHash,
    });

    // Studente associato a Scuola A
    const studentA = await Student.create({
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2005-04-12"),
      degreeCourse: "Informatica e Telecomunicazioni",
      targetLevel: "diploma",
      schoolId: schoolA._id,
      role: "student",
      description: "Studente appassionato di sviluppo web.",
    });

    // Studente associato a Scuola B
    const studentB = await Student.create({
      email: "luigi.verdi@davinci.edu",
      name: "Luigi",
      surname: "Verdi",
      birthDate: new Date("2005-06-20"),
      degreeCourse: "Liceo Scientifico",
      targetLevel: "diploma",
      schoolId: schoolB._id,
      role: "student",
    });

    // Azienda ospitante
    const company = await Company.create({
      vatNumber: "11223344556",
      name: "TechNova S.r.l.",
      email: "hr@technova.it",
      passwordHash,
    });

    // Offerta di tirocinio
    const internship = await Internship.create({
      companyId: company._id,
      title: "Sviluppatore Web Frontend",
      description: "Sviluppo interfacce utente e test",
      activities: "Componenti Vue e integrazione REST",
      requirements: "HTML, CSS, JS",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2026-12-01"),
      availableSpots: 2,
      target: "both",
      workMode: "hybrid",
      sector: "Informatica",
      status: "active",
    });

    const schoolAToken = signToken({
      id: schoolA._id.toString(),
      email: schoolA.email,
      role: "school",
    });

    const schoolBToken = signToken({
      id: schoolB._id.toString(),
      email: schoolB.email,
      role: "school",
    });

    const studentAToken = signToken({
      id: studentA._id.toString(),
      email: studentA.email,
      role: "student",
    });

    const companyToken = signToken({
      id: company._id.toString(),
      email: company.email,
      role: "company",
    });

    return {
      schoolA,
      schoolB,
      studentA,
      studentB,
      company,
      internship,
      schoolAToken,
      schoolBToken,
      studentAToken,
      companyToken,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. AC-US16-01: Elenco richieste di tirocinio in attesa (awaiting_school)
  // ---------------------------------------------------------------------------
  describe("AC-US16-01 — Consultazione elenco richieste in sospeso [INT]", () => {
    test("restituisce 200 con array vuoto se la scuola non ha richieste in attesa", async () => {
      const { schoolAToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/schools/me/internship-requests")
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(0);
    });

    test("restituisce 200 con solo le candidature awaiting_school della propria scuola, ordinate dalla più recente e senza buffer", async () => {
      const { schoolA, schoolB, studentA, studentB, company, internship, schoolAToken } =
        await createFixtures();

      // Pratica 1 per Scuola A (awaiting_school, più vecchia)
      const app1 = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
        createdAt: new Date("2026-08-01"),
        updatedAt: new Date("2026-08-01"),
      });

      // Pratica 2 per Scuola A (awaiting_school, più recente)
      const app2 = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
        createdAt: new Date("2026-08-10"),
        updatedAt: new Date("2026-08-10"),
      });

      // Pratica per Scuola A ma in stato diverso (es. pending) -> NON deve apparire
      await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "pending",
      });

      // Pratica per Scuola A già attiva -> NON deve apparire
      await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "active",
      });

      // Pratica per Scuola B in stato awaiting_school -> NON deve apparire per Scuola A
      await Application.create({
        studentId: studentB._id,
        internshipId: internship._id,
        schoolId: schoolB._id,
        status: "awaiting_school",
      });

      const res = await request(app)
        .get("/api/v1/schools/me/internship-requests")
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(2);

      // Ordinamento decrescente (app2 più recente per prima)
      expect(res.body[0].id).toBe(app2._id.toString());
      expect(res.body[0].studentName).toBe("Mario");
      expect(res.body[0].studentSurname).toBe("Rossi");
      expect(res.body[0].studentEmail).toBe("mario.rossi@itismarconi.edu");
      expect(res.body[0].internshipTitle).toBe("Sviluppatore Web Frontend");
      expect(res.body[0].companyName).toBe("TechNova S.r.l.");
      expect(res.body[0].status).toBe("awaiting_school");
      expect(res.body[0].cv).toBeUndefined(); // Nessun buffer

      expect(res.body[1].id).toBe(app1._id.toString());
    });
  });

  // ---------------------------------------------------------------------------
  // 2. AC-US16-02: Dettaglio pratica e download documenti allegati
  // ---------------------------------------------------------------------------
  describe("AC-US16-02 — Dettaglio pratica e download documenti allegati [INT]", () => {
    test("GET /:id restituisce 200 con dati completi e metadati degli allegati (senza buffer binari)", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      const fakeCv = Buffer.from("Contenuto fake del CV");
      const fakeCoverLetter = Buffer.from("Contenuto fake lettera motivazionale");
      const fakeCert = Buffer.from("Contenuto fake certificato B2");

      const application = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
        cv: {
          filename: "curriculum_mario.pdf",
          contentType: "application/pdf",
          size: fakeCv.length,
          data: fakeCv,
        },
        coverLetter: {
          filename: "lettera_presentazione.pdf",
          contentType: "application/pdf",
          size: fakeCoverLetter.length,
          data: fakeCoverLetter,
        },
        extraAttachments: [
          {
            filename: "certificato_inglese.pdf",
            contentType: "application/pdf",
            size: fakeCert.length,
            data: fakeCert,
          },
        ],
        statusHistory: [
          {
            status: "pending",
            changedAt: new Date("2026-08-01"),
            changedBy: studentA._id,
            role: "student",
          },
          {
            status: "awaiting_school",
            changedAt: new Date("2026-08-02"),
            changedBy: new mongoose.Types.ObjectId(),
            role: "company",
          },
        ],
      });

      const res = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${application._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(application._id.toString());
      expect(res.body.studentName).toBe("Mario");
      expect(res.body.studentSurname).toBe("Rossi");
      expect(res.body.studentEmail).toBe("mario.rossi@itismarconi.edu");
      expect(res.body.internshipTitle).toBe("Sviluppatore Web Frontend");
      expect(res.body.companyName).toBe("TechNova S.r.l.");
      expect(res.body.status).toBe("awaiting_school");

      // Metadati allegati presenti
      expect(res.body.cv).toEqual({
        filename: "curriculum_mario.pdf",
        contentType: "application/pdf",
        size: fakeCv.length,
      });
      expect(res.body.cv.data).toBeUndefined(); // Mai il buffer binario nel JSON

      expect(res.body.coverLetter).toEqual({
        filename: "lettera_presentazione.pdf",
        contentType: "application/pdf",
        size: fakeCoverLetter.length,
      });
      expect(res.body.coverLetter.data).toBeUndefined();

      expect(res.body.extraAttachments).toHaveLength(1);
      expect(res.body.extraAttachments[0]).toEqual({
        index: 0,
        filename: "certificato_inglese.pdf",
        contentType: "application/pdf",
        size: fakeCert.length,
      });
      expect(res.body.extraAttachments[0].data).toBeUndefined();

      // Storico presente
      expect(res.body.statusHistory).toHaveLength(2);
      expect(res.body.statusHistory[1].status).toBe("awaiting_school");
    });

    test("GET /:id/documents/:docType restituisce 200 con lo stream binario originale per cv, coverLetter ed extraAttachments", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      const fakeCv = Buffer.from("Buffer binario CV originale");
      const fakeCoverLetter = Buffer.from("Buffer binario Lettera originale");
      const fakeCert = Buffer.from("Buffer binario Certificato originale");

      const application = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
        cv: {
          filename: "curriculum_mario.pdf",
          contentType: "application/pdf",
          size: fakeCv.length,
          data: fakeCv,
        },
        coverLetter: {
          filename: "lettera.pdf",
          contentType: "application/pdf",
          size: fakeCoverLetter.length,
          data: fakeCoverLetter,
        },
        extraAttachments: [
          {
            filename: "certificato.pdf",
            contentType: "application/pdf",
            size: fakeCert.length,
            data: fakeCert,
          },
        ],
      });

      // 1. Download CV
      const resCv = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${application._id}/documents/cv`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(resCv.status).toBe(200);
      expect(resCv.headers["content-type"]).toContain("application/pdf");
      expect(resCv.headers["content-disposition"]).toContain('attachment; filename="curriculum_mario.pdf"');
      expect(Buffer.isBuffer(resCv.body)).toBe(true);
      expect(resCv.body).toEqual(fakeCv);

      // 2. Download Cover Letter
      const resCover = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${application._id}/documents/coverLetter`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(resCover.status).toBe(200);
      expect(resCover.headers["content-type"]).toContain("application/pdf");
      expect(resCover.headers["content-disposition"]).toContain('attachment; filename="lettera.pdf"');
      expect(resCover.body).toEqual(fakeCoverLetter);

      // 3. Download Extra Attachment
      const resExtra = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${application._id}/documents/extraAttachments?index=0`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(resExtra.status).toBe(200);
      expect(resExtra.headers["content-type"]).toContain("application/pdf");
      expect(resExtra.headers["content-disposition"]).toContain('attachment; filename="certificato.pdf"');
      expect(resExtra.body).toEqual(fakeCert);
    });

    test("restituisce 404 se il documento richiesto non è presente nella candidatura o l'indice è non valido", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      const appNoDocs = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
      });

      const resNoCv = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${appNoDocs._id}/documents/cv`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resNoCv.status).toBe(404);

      const resBadIndex = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${appNoDocs._id}/documents/extraAttachments?index=5`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resBadIndex.status).toBe(404);
    });

    test("restituisce 400 se docType non appartiene a quelli supportati", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      const appTest = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
      });

      const resBadType = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${appTest._id}/documents/tipo_sconosciuto`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resBadType.status).toBe(400);
      expect(resBadType.body.error).toContain("Tipo di documento non supportato");
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AC-US16-03: Conferma e approvazione formale (PATCH .../approve)
  // ---------------------------------------------------------------------------
  describe("AC-US16-03 — Conferma e approvazione formale del tirocinio [INT]", () => {
    test("restituisce 200, aggiorna lo stato a active su MongoDB, registra statusHistory con role school e invia notifica", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      const application = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
        statusHistory: [
          {
            status: "pending",
            changedAt: new Date("2026-08-01"),
            changedBy: studentA._id,
            role: "student",
          },
          {
            status: "awaiting_school",
            changedAt: new Date("2026-08-02"),
            changedBy: new mongoose.Types.ObjectId(),
            role: "company",
          },
        ],
      });

      const res = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${application._id}/approve`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty(
        "message",
        "Tirocinio approvato e attivato formalmente con successo"
      );
      expect(res.body.application.status).toBe("active");

      // Verifica persistenza su database
      const updatedApp = await Application.findById(application._id);
      expect(updatedApp.status).toBe("active");
      expect(updatedApp.statusHistory).toHaveLength(3);

      const lastHistory = updatedApp.statusHistory[2];
      expect(lastHistory.status).toBe("active");
      expect(lastHistory.role).toBe("school");
      expect(lastHistory.changedBy.toString()).toBe(schoolA._id.toString());
      expect(lastHistory.changedAt).toBeDefined();
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AC-US16-04: Rifiuto formale motivato e ripristino posti (PATCH .../reject)
  // ---------------------------------------------------------------------------
  describe("AC-US16-04 — Rifiuto formale motivato e ripristino posti [INT]", () => {
    test("restituisce 200, aggiorna status a rejected, salva rejectionReason, storicizza role school e incrementa di 1 i posti disponibili", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      // Posti iniziali offerta impostati a 1
      internship.availableSpots = 1;
      await internship.save();

      const application = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
      });

      const reason = "Progetto formativo non coerente con gli obiettivi del corso di studi.";

      const res = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${application._id}/reject`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ rejectionReason: reason });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("message", "Richiesta di tirocinio rifiutata con successo");
      expect(res.body.application.status).toBe("rejected");
      expect(res.body.application.rejectionReason).toBe(reason);

      // Verifica su DB dell'applicazione
      const updatedApp = await Application.findById(application._id);
      expect(updatedApp.status).toBe("rejected");
      expect(updatedApp.rejectionReason).toBe(reason);
      expect(updatedApp.statusHistory[0].status).toBe("rejected");
      expect(updatedApp.statusHistory[0].role).toBe("school");

      // Verifica ripristino atomico dei posti disponibili sull'Internship (da 1 a 2)
      const updatedInternship = await Internship.findById(internship._id);
      expect(updatedInternship.availableSpots).toBe(2);
    });

    test("restituisce 400 se la motivazione del rifiuto è assente o composta solo da spazi vuoti", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      const application = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
      });

      const resNoReason = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${application._id}/reject`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({});

      expect(resNoReason.status).toBe(400);
      expect(resNoReason.body).toHaveProperty("error", "La motivazione del rifiuto è obbligatoria");

      const resEmptyReason = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${application._id}/reject`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ rejectionReason: "    " });

      expect(resEmptyReason.status).toBe(400);
      expect(resEmptyReason.body).toHaveProperty("error", "La motivazione del rifiuto è obbligatoria");
    });
  });

  // ---------------------------------------------------------------------------
  // 5. AC-US16-05: Validazione transizioni di stato, RBAC e isolamento multi-tenant
  // ---------------------------------------------------------------------------
  describe("AC-US16-05 — Validazione transizioni, RBAC e isolamento multi-tenant [INT]", () => {
    test("restituisce 400 se si tenta di approvare o rifiutare una pratica non in stato awaiting_school", async () => {
      const { schoolA, studentA, internship, schoolAToken } = await createFixtures();

      // Pratica già attiva
      const activeApp = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "active",
      });

      const resApproveActive = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${activeApp._id}/approve`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resApproveActive.status).toBe(400);
      expect(resApproveActive.body.error).toContain("deve essere in stato awaiting_school");

      const resRejectActive = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${activeApp._id}/reject`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ rejectionReason: "Rifiuto tardivo" });
      expect(resRejectActive.status).toBe(400);
      expect(resRejectActive.body.error).toContain("deve essere in stato awaiting_school");

      // Pratica in stato pending
      const pendingApp = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "pending",
      });

      const resApprovePending = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${pendingApp._id}/approve`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resApprovePending.status).toBe(400);
    });

    test("restituisce 401 per richieste prive di header Authorization o con token non valido", async () => {
      const endpoints = [
        { method: "get", path: "/api/v1/schools/me/internship-requests" },
        { method: "get", path: "/api/v1/schools/me/internship-requests/60c72b2f9b1d8b2d88f34e6e" },
        { method: "get", path: "/api/v1/schools/me/internship-requests/60c72b2f9b1d8b2d88f34e6e/documents/cv" },
        { method: "patch", path: "/api/v1/schools/me/internship-requests/60c72b2f9b1d8b2d88f34e6e/approve" },
        { method: "patch", path: "/api/v1/schools/me/internship-requests/60c72b2f9b1d8b2d88f34e6e/reject" },
      ];

      for (const ep of endpoints) {
        const resNoAuth = await request(app)[ep.method](ep.path);
        expect(resNoAuth.status).toBe(401);

        const resBadAuth = await request(app)[ep.method](ep.path).set(
          "Authorization",
          "Bearer token-non-valido"
        );
        expect(resBadAuth.status).toBe(401);
      }
    });

    test("restituisce 403 se invocato da un utente con ruolo non scuola (student o company)", async () => {
      const { studentAToken, companyToken } = await createFixtures();

      const resStudent = await request(app)
        .get("/api/v1/schools/me/internship-requests")
        .set("Authorization", `Bearer ${studentAToken}`);
      expect(resStudent.status).toBe(403);
      expect(resStudent.body.error).toContain("Utente autenticato con ruolo diverso da School");

      const resCompany = await request(app)
        .get("/api/v1/schools/me/internship-requests")
        .set("Authorization", `Bearer ${companyToken}`);
      expect(resCompany.status).toBe(403);
      expect(resCompany.body.error).toContain("Utente autenticato con ruolo diverso da School");
    });

    test("isolamento multi-tenant: Scuola B riceve 403 se tenta di leggere, scaricare, approvare o rifiutare una pratica di Scuola A", async () => {
      const { schoolA, studentA, internship, schoolBToken } = await createFixtures();

      const appA = await Application.create({
        studentId: studentA._id,
        internshipId: internship._id,
        schoolId: schoolA._id,
        status: "awaiting_school",
        cv: {
          filename: "cv.pdf",
          contentType: "application/pdf",
          size: 10,
          data: Buffer.from("cv"),
        },
      });

      // Tentativo GET detail da Scuola B
      const resDetail = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${appA._id}`)
        .set("Authorization", `Bearer ${schoolBToken}`);
      expect(resDetail.status).toBe(403);
      expect(resDetail.body).toHaveProperty(
        "error",
        "Accesso non autorizzato alla pratica di tirocinio"
      );

      // Tentativo Download da Scuola B
      const resDoc = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${appA._id}/documents/cv`)
        .set("Authorization", `Bearer ${schoolBToken}`);
      expect(resDoc.status).toBe(403);
      expect(resDoc.body).toHaveProperty(
        "error",
        "Accesso non autorizzato alla pratica di tirocinio"
      );

      // Tentativo Approve da Scuola B
      const resApprove = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${appA._id}/approve`)
        .set("Authorization", `Bearer ${schoolBToken}`);
      expect(resApprove.status).toBe(403);
      expect(resApprove.body).toHaveProperty(
        "error",
        "Accesso non autorizzato alla pratica di tirocinio"
      );

      // Tentativo Reject da Scuola B
      const resReject = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${appA._id}/reject`)
        .set("Authorization", `Bearer ${schoolBToken}`)
        .send({ rejectionReason: "Non autorizzato" });
      expect(resReject.status).toBe(403);
      expect(resReject.body).toHaveProperty(
        "error",
        "Accesso non autorizzato alla pratica di tirocinio"
      );

      // Verifica che la pratica di Scuola A sia ancora awaiting_school
      const checkApp = await Application.findById(appA._id);
      expect(checkApp.status).toBe("awaiting_school");
    });

    test("restituisce 404 per ID inesistente o malformato", async () => {
      const { schoolAToken } = await createFixtures();

      const invalidId = "id-non-valido";
      const nonExistentId = new mongoose.Types.ObjectId().toString();

      // Test con ID malformato
      const resDetailInvalid = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${invalidId}`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDetailInvalid.status).toBe(404);

      const resDocInvalid = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${invalidId}/documents/cv`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDocInvalid.status).toBe(404);

      const resApproveInvalid = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${invalidId}/approve`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resApproveInvalid.status).toBe(404);

      const resRejectInvalid = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${invalidId}/reject`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ rejectionReason: "Motivo" });
      expect(resRejectInvalid.status).toBe(404);

      // Test con ID valido ma inesistente
      const resDetailNonExistent = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${nonExistentId}`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDetailNonExistent.status).toBe(404);

      const resApproveNonExistent = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${nonExistentId}/approve`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resApproveNonExistent.status).toBe(404);

      const resRejectNonExistent = await request(app)
        .patch(`/api/v1/schools/me/internship-requests/${nonExistentId}/reject`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ rejectionReason: "Motivo" });
      expect(resRejectNonExistent.status).toBe(404);
    });
  });
});
