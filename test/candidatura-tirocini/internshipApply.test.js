import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Internship } from "../../src/models/internship.js";
import { Student } from "../../src/models/student.js";
import { School } from "../../src/models/school.js";
import { Company } from "../../src/models/company.js";
import { Application } from "../../src/models/application.js";
import { hashPassword, signToken } from "../../src/utils/crypto.js";

let mongoServer;

// Parser binario per verificare il download degli allegati
const binaryParser = (res, callback) => {
  const chunks = [];
  res.on("data", (chunk) => chunks.push(chunk));
  res.on("end", () => callback(null, Buffer.concat(chunks)));
};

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

describe("US-17 – Candidatura rapida e trasparenza sulla concorrenza Integration Tests [INT]", () => {
  // Helper per predisporre le fixture di base
  async function createFixtures() {
    const passwordHash = await hashPassword("Secret123!");

    // Scuola
    const school = await School.create({
      vatNumber: "12345678901",
      name: "ITIS Marconi",
      schoolType: "superiore",
      domain: "itismarconi.edu",
      email: "segreteria@itismarconi.edu",
      passwordHash,
    });

    // Azienda ospitante
    const company = await Company.create({
      vatNumber: "11223344556",
      name: "TechNova S.r.l.",
      email: "hr@technova.it",
      passwordHash,
      location: "Milano (MI)",
    });

    // Studente principale (candidato corrente)
    const student = await Student.create({
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2005-04-12"),
      degreeCourse: "Informatica e Telecomunicazioni",
      targetLevel: "diploma",
      schoolId: school._id,
      role: "student",
      description: "Studente appassionato di sviluppo web.",
    });

    // Altro studente (per concorrenza)
    const otherStudent = await Student.create({
      email: "luca.bianchi@itismarconi.edu",
      name: "Luca",
      surname: "Bianchi",
      birthDate: new Date("2005-07-23"),
      degreeCourse: "Informatica e Telecomunicazioni",
      targetLevel: "diploma",
      schoolId: school._id,
      role: "student",
    });

    // Terzo studente (per test candidatura cancellata)
    const thirdStudent = await Student.create({
      email: "giulia.verdi@itismarconi.edu",
      name: "Giulia",
      surname: "Verdi",
      birthDate: new Date("2005-09-15"),
      degreeCourse: "Informatica e Telecomunicazioni",
      targetLevel: "diploma",
      schoolId: school._id,
      role: "student",
    });

    // Offerta di tirocinio attiva con posti disponibili
    const internship = await Internship.create({
      companyId: company._id,
      title: "Sviluppatore Web Frontend Vue",
      description: "Tirocinio formativo su Vue 3, Vite e REST API",
      activities: "Sviluppo componenti e test unitari",
      requirements: "Basi di HTML, CSS e JavaScript",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      target: "both",
      workMode: "hybrid",
      sector: "Informatica",
      keywords: ["vue", "javascript"],
      status: "active",
    });

    const studentToken = signToken({
      id: student._id.toString(),
      email: student.email,
      role: "student",
    });

    const otherStudentToken = signToken({
      id: otherStudent._id.toString(),
      email: otherStudent.email,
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
      student,
      otherStudent,
      thirdStudent,
      internship,
      studentToken,
      otherStudentToken,
      companyToken,
      schoolToken,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. AC-US17-01: Invio rapido della candidatura senza allegati
  // ---------------------------------------------------------------------------
  describe("AC-US17-01 — Invio rapido della candidatura [INT]", () => {
    test("restituisce 201 Created con body JSON {}, crea la candidatura in stato pending e non espone buffer binari", async () => {
      const { student, school, internship, studentToken } = await createFixtures();

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("message", "Candidatura inviata con successo");
      expect(res.body).toHaveProperty("id");
      expect(res.body.studentId).toBe(student._id.toString());
      expect(res.body.internshipId).toBe(internship._id.toString());
      expect(res.body.schoolId).toBe(school._id.toString());
      expect(res.body.status).toBe("pending");
      expect(res.body.hasApplied).toBe(true);
      expect(res.body.applicationsCount).toBe(1);
      expect(res.body.cv).toBeNull();
      expect(res.body.coverLetter).toBeNull();
      expect(res.body.extraAttachments).toEqual([]);
      expect(res.body.createdAt).toBeDefined();

      // Verifica rigorosa: nessun buffer binario deve essere esposto nel JSON
      expect(res.body.data).toBeUndefined();

      // Verifica persistenza su MongoDB
      const savedApp = await Application.findById(res.body.id);
      expect(savedApp).not.toBeNull();
      expect(savedApp.status).toBe("pending");
      expect(savedApp.studentId.toString()).toBe(student._id.toString());
      expect(savedApp.internshipId.toString()).toBe(internship._id.toString());
      expect(savedApp.schoolId.toString()).toBe(school._id.toString());
      expect(savedApp.cv).toBeUndefined();
      expect(savedApp.coverLetter).toBeUndefined();
      expect(savedApp.extraAttachments).toEqual([]);

      // Verifica corretta inizializzazione di statusHistory (RNF7)
      expect(savedApp.statusHistory).toHaveLength(1);
      expect(savedApp.statusHistory[0].status).toBe("pending");
      expect(savedApp.statusHistory[0].role).toBe("student");
      expect(savedApp.statusHistory[0].changedBy.toString()).toBe(student._id.toString());
      expect(savedApp.statusHistory[0].changedAt).toBeDefined();
    });

    test("supporta anche l'invio via multipart/form-data senza file allegati restituendo 201 Created", async () => {
      const { internship, studentToken } = await createFixtures();

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .field("notes", "Candidatura rapida semplice");

      expect(res.status).toBe(201);
      expect(res.body.status).toBe("pending");
      expect(res.body.hasApplied).toBe(true);
      expect(res.body.applicationsCount).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. AC-US17-02: Upload allegati in memoria e compatibilità US-13/US-16
  // ---------------------------------------------------------------------------
  describe("AC-US17-02 — Upload allegati e compatibilità con US-13 e US-16 [INT]", () => {
    test("consente il caricamento di cv, coverLetter e 2 allegati extra salvando i Buffer e restituendo 201 con metadati", async () => {
      const { student, internship, studentToken } = await createFixtures();

      const cvContent = Buffer.from("Contenuto binario Curriculum Vitae di Mario Rossi");
      const coverLetterContent = Buffer.from("Contenuto binario Lettera di Motivazione");
      const extra1Content = Buffer.from("Contenuto binario Certificato Inglese B2 PDF");
      const extra2Content = Buffer.from("Contenuto binario Immagine Portfolio PNG");

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("cv", cvContent, "cv_mario.pdf")
        .attach("coverLetter", coverLetterContent, "lettera.docx")
        .attach("extraAttachments", extra1Content, "certificato.pdf")
        .attach("extraAttachments", extra2Content, "portfolio.png");

      expect(res.status).toBe(201);
      expect(res.body.cv).toEqual({
        filename: "cv_mario.pdf",
        contentType: "application/pdf",
        size: cvContent.length,
      });
      expect(res.body.coverLetter).toEqual({
        filename: "lettera.docx",
        contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        size: coverLetterContent.length,
      });
      expect(res.body.extraAttachments).toHaveLength(2);
      expect(res.body.extraAttachments[0]).toEqual({
        index: 0,
        filename: "certificato.pdf",
        contentType: "application/pdf",
        size: extra1Content.length,
      });
      expect(res.body.extraAttachments[1]).toEqual({
        index: 1,
        filename: "portfolio.png",
        contentType: "image/png",
        size: extra2Content.length,
      });

      // Nessun buffer restituito nel JSON
      expect(res.body.cv.data).toBeUndefined();
      expect(res.body.coverLetter.data).toBeUndefined();
      expect(res.body.extraAttachments[0].data).toBeUndefined();

      // Verifica salvataggio integro dei buffer su MongoDB
      const savedApp = await Application.findById(res.body.id);
      expect(Buffer.from(savedApp.cv.data).equals(cvContent)).toBe(true);
      expect(Buffer.from(savedApp.coverLetter.data).equals(coverLetterContent)).toBe(true);
      expect(Buffer.from(savedApp.extraAttachments[0].data).equals(extra1Content)).toBe(true);
      expect(Buffer.from(savedApp.extraAttachments[1].data).equals(extra2Content)).toBe(true);
    });

    test("sanitizza il nome del file originale prevenendo path traversal", async () => {
      const { internship, studentToken } = await createFixtures();

      const cvContent = Buffer.from("CV con path traversal");

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("cv", cvContent, "../../pericoloso/mio-cv.pdf");

      expect(res.status).toBe(201);
      expect(res.body.cv.filename).toBe("mio-cv.pdf");

      const savedApp = await Application.findById(res.body.id);
      expect(savedApp.cv.filename).toBe("mio-cv.pdf");
    });

    test("garantisce compatibilità byte-per-byte con il download allegati di US-13 (Azienda) e US-16 (Scuola)", async () => {
      const { studentToken, companyToken, schoolToken, internship } = await createFixtures();

      const cvContent = Buffer.from("Buffer binario originale CV per test compatibilità");
      const extraContent = Buffer.from("Buffer binario originale allegato extra");

      const resApply = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("cv", cvContent, "cv_compatibile.pdf")
        .attach("extraAttachments", extraContent, "cert_inglese.pdf");

      expect(resApply.status).toBe(201);
      const applicationId = resApply.body.id;

      // 1. Download CV da parte dell'azienda ospitante (US-13)
      const resCvCompany = await request(app)
        .get(`/api/v1/applications/${applicationId}/documents/cv`)
        .set("Authorization", `Bearer ${companyToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(resCvCompany.status).toBe(200);
      expect(resCvCompany.headers["content-type"]).toContain("application/pdf");
      expect(resCvCompany.headers["content-disposition"]).toContain('filename="cv_compatibile.pdf"');
      expect(resCvCompany.body).toEqual(cvContent);

      // 2. Download Allegato Extra da parte dell'azienda ospitante (US-13)
      const resExtraCompany = await request(app)
        .get(`/api/v1/applications/${applicationId}/documents/extraAttachments?index=0`)
        .set("Authorization", `Bearer ${companyToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(resExtraCompany.status).toBe(200);
      expect(resExtraCompany.body).toEqual(extraContent);

      // 3. Download da parte della scuola dello studente (US-16)
      const resCvSchool = await request(app)
        .get(`/api/v1/schools/me/internship-requests/${applicationId}/documents/cv`)
        .set("Authorization", `Bearer ${schoolToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(resCvSchool.status).toBe(200);
      expect(resCvSchool.body).toEqual(cvContent);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AC-US17-03 & AC-US17-04: Trasparenza concorrenza, aggiornamento e anonimato
  // ---------------------------------------------------------------------------
  describe("AC-US17-03 & AC-US17-04 — Trasparenza concorrenza e aggiornamento contatori [INT]", () => {
    test("aggiorna applicationsCount e hasApplied escludendo le candidature cancellate e tutelando l'anonimato (RNF9)", async () => {
      const {
        school,
        student,
        otherStudent,
        thirdStudent,
        internship,
        studentToken,
        otherStudentToken,
      } = await createFixtures();

      // Altro studente già candidato (candidatura pending valida -> concorrenza = 1)
      await Application.create({
        studentId: otherStudent._id,
        internshipId: internship._id,
        schoolId: school._id,
        status: "pending",
        statusHistory: [{ status: "pending", changedBy: otherStudent._id, role: "student" }],
      });

      // Terzo studente con candidatura cancellata (NON deve essere conteggiata nella concorrenza)
      await Application.create({
        studentId: thirdStudent._id,
        internshipId: internship._id,
        schoolId: school._id,
        status: "cancelled",
        statusHistory: [{ status: "cancelled", changedBy: thirdStudent._id, role: "student" }],
      });

      // Prima della candidatura: GET /internships/:id riporta applicationsCount: 1 e hasApplied: false
      const resBefore = await request(app)
        .get(`/api/v1/internships/${internship._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(resBefore.status).toBe(200);
      expect(resBefore.body.applicationsCount).toBe(1);
      expect(resBefore.body.hasApplied).toBe(false);

      // Invio della candidatura da parte dello studente corrente
      const resApply = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});

      expect(resApply.status).toBe(201);
      expect(resApply.body.hasApplied).toBe(true);
      expect(resApply.body.applicationsCount).toBe(2);

      // Nuova GET /internships/:id dopo la candidatura
      const resAfter = await request(app)
        .get(`/api/v1/internships/${internship._id}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(resAfter.status).toBe(200);
      expect(resAfter.body.applicationsCount).toBe(2);
      expect(resAfter.body.hasApplied).toBe(true);

      // Verifica anonimato concorrenti (RNF9, CH-S.T.E.P. 04): nessun nominativo di altri candidati presente
      expect(resAfter.body.applicants).toBeUndefined();
      expect(resAfter.body.candidates).toBeUndefined();
      expect(resAfter.body.otherStudentName).toBeUndefined();
      expect(resApply.body.applicants).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AC-US17-05: Duplicati, ri-invio, offerte archiviate/piene, RBAC e validazioni
  // ---------------------------------------------------------------------------
  describe("AC-US17-05 — Duplicati, ri-invio, controlli di stato, RBAC e validazioni [INT]", () => {
    test("restituisce 409 Conflict se lo studente ha già una candidatura attiva per la stessa offerta", async () => {
      const { internship, studentToken } = await createFixtures();

      // Prima candidatura riuscita
      const res1 = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});
      expect(res1.status).toBe(201);

      // Secondo tentativo per la stessa offerta dello stesso studente -> 409 Conflict
      const resDuplicate = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});

      expect(resDuplicate.status).toBe(409);
      expect(resDuplicate.body).toHaveProperty(
        "error",
        "Hai già inviato una candidatura per questa offerta di tirocinio"
      );

      // Verifica che su DB sia presente solo una singola candidatura
      const appCount = await Application.countDocuments({ internshipId: internship._id });
      expect(appCount).toBe(1);
    });

    test("consente il ri-invio con 201 Created se la precedente candidatura dello studente era in stato cancelled", async () => {
      const { student, school, internship, studentToken } = await createFixtures();

      // Candidatura precedente annullata
      await Application.create({
        studentId: student._id,
        internshipId: internship._id,
        schoolId: school._id,
        status: "cancelled",
        statusHistory: [{ status: "cancelled", changedBy: student._id, role: "student" }],
      });

      // Il ri-invio deve avere successo
      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});

      expect(res.status).toBe(201);
      expect(res.body.status).toBe("pending");
      expect(res.body.hasApplied).toBe(true);
      expect(res.body.applicationsCount).toBe(1);
    });

    test("restituisce 400 Bad Request se l'offerta di tirocinio è in stato archived", async () => {
      const { company, studentToken } = await createFixtures();

      const archivedInternship = await Internship.create({
        companyId: company._id,
        title: "Offerta Chiusa Archiviata",
        description: "Descrizione",
        activities: "Attività",
        requirements: "Requisiti",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-06-01"),
        availableSpots: 2,
        target: "both",
        workMode: "remote",
        sector: "Informatica",
        status: "archived",
      });

      const res = await request(app)
        .post(`/api/v1/internships/${archivedInternship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty(
        "error",
        "Impossibile candidarsi a un'offerta di tirocinio archiviata"
      );
    });

    test("restituisce 400 Bad Request se i posti disponibili sono esauriti (availableSpots === 0)", async () => {
      const { internship, studentToken } = await createFixtures();

      internship.availableSpots = 0;
      await internship.save();

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "Posti disponibili esauriti per questa offerta");
    });

    test("restituisce 401 Unauthorized senza token o con token non valido", async () => {
      const { internship } = await createFixtures();

      const resNoAuth = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .send({});
      expect(resNoAuth.status).toBe(401);
      expect(resNoAuth.body).toHaveProperty("error", "Token JWT mancante o non valido");

      const resBadAuth = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", "Bearer token-malformato")
        .send({});
      expect(resBadAuth.status).toBe(401);
    });

    test("restituisce 403 Forbidden se invocato con token aziendale o scolastico (ruolo diverso da student)", async () => {
      const { internship, companyToken, schoolToken } = await createFixtures();

      const resCompany = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${companyToken}`)
        .send({});
      expect(resCompany.status).toBe(403);
      expect(resCompany.body.error).toContain("Utente autenticato con ruolo diverso da Student");

      const resSchool = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${schoolToken}`)
        .send({});
      expect(resSchool.status).toBe(403);
      expect(resSchool.body.error).toContain("Utente autenticato con ruolo diverso da Student");
    });

    test("restituisce 400 per ID offerta malformato e 404 se l'offerta non esiste a database", async () => {
      const { studentToken } = await createFixtures();

      const resInvalidId = await request(app)
        .post("/api/v1/internships/id-non-valido/apply")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});
      expect(resInvalidId.status).toBe(400);
      expect(resInvalidId.body).toHaveProperty("error", "Identificativo offerta non valido");

      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const resNotFound = await request(app)
        .post(`/api/v1/internships/${nonExistentId}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({});
      expect(resNotFound.status).toBe(404);
      expect(resNotFound.body).toHaveProperty("error", "Offerta di tirocinio non trovata");
    });

    test("gestione errori multer: rifiuta file superiori a 5 MB restituendo 400 Bad Request senza salvare record", async () => {
      const { internship, studentToken } = await createFixtures();

      // Buffer > 5 MB (5 MB + 1024 byte)
      const bigBuffer = Buffer.alloc(5 * 1024 * 1024 + 1024);

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("cv", bigBuffer, "cv_grandissimo.pdf");

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("limite massimo consentito di 5 MB");

      const count = await Application.countDocuments({ internshipId: internship._id });
      expect(count).toBe(0);
    });

    test("gestione errori multer: rifiuta più di 3 allegati extra restituendo 400 Bad Request", async () => {
      const { internship, studentToken } = await createFixtures();

      const dummyBuf = Buffer.from("allegato");

      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("extraAttachments", dummyBuf, "extra1.pdf")
        .attach("extraAttachments", dummyBuf, "extra2.pdf")
        .attach("extraAttachments", dummyBuf, "extra3.pdf")
        .attach("extraAttachments", dummyBuf, "extra4.pdf"); // 4 file > max 3

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Numero massimo di allegati superato");

      const count = await Application.countDocuments({ internshipId: internship._id });
      expect(count).toBe(0);
    });

    test("gestione errori multer: rifiuta formati o MIME non consentiti (es. .exe o immagine su cv) restituendo 400", async () => {
      const { internship, studentToken } = await createFixtures();

      const fakeExe = Buffer.from("eseguibile");
      const resExe = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("cv", fakeExe, "cv.exe");

      expect(resExe.status).toBe(400);
      expect(resExe.body.error).toContain("Formato file non supportato");

      const fakePng = Buffer.from("immagine png");
      const resPngOnCv = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("cv", fakePng, "cv.png");

      expect(resPngOnCv.status).toBe(400);
      expect(resPngOnCv.body.error).toContain("Formato file non supportato per cv");

      const count = await Application.countDocuments({ internshipId: internship._id });
      expect(count).toBe(0);
    });

    test("gestione errori multer: rifiuta campi file inattesi restituendo 400 Bad Request", async () => {
      const { internship, studentToken } = await createFixtures();

      const dummyBuf = Buffer.from("file");
      const res = await request(app)
        .post(`/api/v1/internships/${internship._id}/apply`)
        .set("Authorization", `Bearer ${studentToken}`)
        .attach("campoInatteso", dummyBuf, "test.pdf");

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();

      const count = await Application.countDocuments({ internshipId: internship._id });
      expect(count).toBe(0);
    });
  });
});
