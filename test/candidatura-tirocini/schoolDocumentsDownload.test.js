import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import JSZip from "jszip";
import { app } from "../../src/app.js";
import { Student } from "../../src/models/student.js";
import { School } from "../../src/models/school.js";
import { Company } from "../../src/models/company.js";
import { SchoolDocument } from "../../src/models/schoolDocument.js";
import { hashPassword, signToken } from "../../src/utils/crypto.js";

let mongoServer;

// Parser per gestire buffer binari in Supertest (per PDF, ZIP e stream)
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
  await SchoolDocument.deleteMany({});
  await Student.deleteMany({});
  await Company.deleteMany({});
  await School.deleteMany({});
});

describe("US-10 – Download della modulistica burocratica scolastica Integration Tests [INT]", () => {
  // Helper per predisporre le fixture di base
  async function createFixtures() {
    const passwordHash = await hashPassword("Secret123!");

    // Scuola A (Università di Trento)
    const schoolA = await School.create({
      vatNumber: "12345678901",
      name: "Università di Trento",
      schoolType: "università",
      domain: "unitn.it",
      email: "segreteria@unitn.it",
      passwordHash,
    });

    // Scuola B (Politecnico di Milano - per test isolamento multi-tenant)
    const schoolB = await School.create({
      vatNumber: "98765432101",
      name: "Politecnico di Milano",
      schoolType: "università",
      domain: "polimi.it",
      email: "segreteria@polimi.it",
      passwordHash,
    });

    // Scuola C (senza alcun documento)
    const schoolC = await School.create({
      vatNumber: "11223344557",
      name: "Scuola Senza Documenti",
      schoolType: "superiore",
      domain: "scuolavuota.edu",
      email: "info@scuolavuota.edu",
      passwordHash,
    });

    // Studente A iscritto a Scuola A
    const studentA = await Student.create({
      email: "mario.rossi@unitn.it",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2004-05-14"),
      degreeCourse: "Informatica",
      targetLevel: "triennale",
      schoolId: schoolA._id,
      role: "student",
    });

    // Studente B iscritto a Scuola B
    const studentB = await Student.create({
      email: "luigi.bianchi@polimi.it",
      name: "Luigi",
      surname: "Bianchi",
      birthDate: new Date("2003-11-20"),
      degreeCourse: "Ingegneria Informatica",
      targetLevel: "magistrale",
      schoolId: schoolB._id,
      role: "student",
    });

    // Studente C iscritto a Scuola C (senza documenti)
    const studentC = await Student.create({
      email: "anna.verdi@scuolavuota.edu",
      name: "Anna",
      surname: "Verdi",
      birthDate: new Date("2005-02-10"),
      degreeCourse: "Liceo Scientifico",
      targetLevel: "diploma",
      schoolId: schoolC._id,
      role: "student",
    });

    // Azienda per test controlli RBAC
    const company = await Company.create({
      vatNumber: "11223344556",
      name: "TechNova S.r.l.",
      email: "hr@technova.it",
      passwordHash,
    });

    const studentAToken = signToken({
      id: studentA._id.toString(),
      email: studentA.email,
      role: "student",
    });

    const studentBToken = signToken({
      id: studentB._id.toString(),
      email: studentB.email,
      role: "student",
    });

    const studentCToken = signToken({
      id: studentC._id.toString(),
      email: studentC.email,
      role: "student",
    });

    const schoolToken = signToken({
      id: schoolA._id.toString(),
      email: schoolA.email,
      role: "school",
    });

    const companyToken = signToken({
      id: company._id.toString(),
      email: company.email,
      role: "company",
    });

    // Creazione documenti Scuola A
    const pdfData1 = Buffer.from("Contenuto binario convenzione tirocinio PDF Unitn");
    const docA1 = await SchoolDocument.create({
      schoolId: schoolA._id,
      title: "Convenzione di Tirocinio Curriculare",
      description: "Modello ufficiale da compilare prima dell'avvio",
      fileName: "convenzione.pdf",
      mimeType: "application/pdf",
      fileSize: pdfData1.length,
      fileData: pdfData1,
      active: true,
      createdAt: new Date("2026-09-01"),
    });

    const docxData = Buffer.from("Contenuto binario progetto formativo DOCX Unitn");
    const docA2 = await SchoolDocument.create({
      schoolId: schoolA._id,
      title: "Progetto Formativo Individuale",
      description: "Schema dettagliato degli obiettivi e attività",
      fileName: "progetto.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      fileSize: docxData.length,
      fileData: docxData,
      active: true,
      createdAt: new Date("2026-09-05"),
    });

    // Documento attivo con stesso fileName di docA1 per verificare la gestione deduplicazione nello .zip
    const pdfData2 = Buffer.from("Contenuto binario secondo documento con stesso nome convenzione.pdf");
    const docA3 = await SchoolDocument.create({
      schoolId: schoolA._id,
      title: "Convenzione Integrazione Sicurezza",
      description: "Allegato integrativo sicurezza sul lavoro",
      fileName: "convenzione.pdf",
      mimeType: "application/pdf",
      fileSize: pdfData2.length,
      fileData: pdfData2,
      active: true,
      createdAt: new Date("2026-09-10"),
    });

    // Documento Scuola A disattivato (active: false)
    const inactiveData = Buffer.from("Contenuto binario regolamento vecchio non attivo");
    const docAInactive = await SchoolDocument.create({
      schoolId: schoolA._id,
      title: "Vecchio Regolamento Tirocini 2024",
      fileName: "vecchio_regolamento.pdf",
      mimeType: "application/pdf",
      fileSize: inactiveData.length,
      fileData: inactiveData,
      active: false,
    });

    // Documento attivo Scuola B (per test isolamento multi-tenant)
    const polimiData = Buffer.from("Contenuto binario guida tirocini Polimi");
    const docB = await SchoolDocument.create({
      schoolId: schoolB._id,
      title: "Guida Tirocini Polimi",
      fileName: "guida_polimi.pdf",
      mimeType: "application/pdf",
      fileSize: polimiData.length,
      fileData: polimiData,
      active: true,
    });

    return {
      schoolA,
      schoolB,
      schoolC,
      studentA,
      studentB,
      studentC,
      studentAToken,
      studentBToken,
      studentCToken,
      schoolToken,
      companyToken,
      docA1,
      docA2,
      docA3,
      docAInactive,
      docB,
      pdfData1,
      docxData,
      pdfData2,
      polimiData,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. AC-US10-01: Consultazione elenco moduli attivi della scuola
  // ---------------------------------------------------------------------------
  describe("AC-US10-01 — Elenco moduli attivi della scuola per lo studente [INT]", () => {
    test("GET /school-documents restituisce 200 con i soli documenti attivi della propria scuola e privi di fileData", async () => {
      const { studentAToken, docA1, docA2, docA3, docAInactive, docB } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/school-documents")
        .set("Authorization", `Bearer ${studentAToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("school");
      expect(res.body.school.name).toBe("Università di Trento");
      expect(Array.isArray(res.body.documents)).toBe(true);

      // Deve contenere solo i 3 documenti attivi di Scuola A
      expect(res.body.documents).toHaveLength(3);
      const docIds = res.body.documents.map((d) => d.id);
      expect(docIds).toContain(docA1._id.toString());
      expect(docIds).toContain(docA2._id.toString());
      expect(docIds).toContain(docA3._id.toString());

      // NON deve contenere il documento disattivato di Scuola A
      expect(docIds).not.toContain(docAInactive._id.toString());

      // NON deve contenere il documento di Scuola B
      expect(docIds).not.toContain(docB._id.toString());

      // Nessun buffer fileData deve essere esposto nel JSON
      res.body.documents.forEach((doc) => {
        expect(doc.fileData).toBeUndefined();
        expect(doc.title).toBeDefined();
        expect(doc.fileName).toBeDefined();
        expect(doc.fileSize).toBeGreaterThan(0);
      });
    });

    test("GET /school-documents restituisce 200 con array vuoto e messaggio se la scuola non ha documenti attivi (UC-08 eccezione 1)", async () => {
      const { studentCToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/school-documents")
        .set("Authorization", `Bearer ${studentCToken}`);

      expect(res.status).toBe(200);
      expect(res.body.documents).toHaveLength(0);
      expect(res.body).toHaveProperty("message");
      expect(res.body.message.length).toBeGreaterThan(0);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. AC-US10-02: Download singolo file originale
  // ---------------------------------------------------------------------------
  describe("AC-US10-02 — Download singolo file originale [INT]", () => {
    test("GET /:docId/download restituisce 200 con stream binario, Content-Type, Content-Disposition e payload identico per file PDF", async () => {
      const { studentAToken, docA1, pdfData1 } = await createFixtures();

      const res = await request(app)
        .get(`/api/v1/students/me/school-documents/${docA1._id}/download`)
        .set("Authorization", `Bearer ${studentAToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/pdf");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="convenzione.pdf"');
      expect(res.headers["content-length"]).toBe(String(pdfData1.length));
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body.equals(pdfData1)).toBe(true);
    });

    test("GET /:docId/download restituisce 200 per documento DOCX", async () => {
      const { studentAToken, docA2, docxData } = await createFixtures();

      const res = await request(app)
        .get(`/api/v1/students/me/school-documents/${docA2._id}/download`)
        .set("Authorization", `Bearer ${studentAToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("officedocument.wordprocessingml.document");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="progetto.docx"');
      expect(res.body.equals(docxData)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AC-US10-03: Download massivo archivio compresso .zip (UC-08 Estensione 1)
  // ---------------------------------------------------------------------------
  describe("AC-US10-03 — Download massivo archivio compresso .zip [INT]", () => {
    test("GET /download-all restituisce 200 con application/zip, filename nominato con il dominio della scuola e magic bytes ZIP validi", async () => {
      const { studentAToken, pdfData1, docxData, pdfData2 } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/school-documents/download-all")
        .set("Authorization", `Bearer ${studentAToken}`)
        .buffer(true)
        .parse(binaryParser);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/zip");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="modulistica-unitn.it.zip"');
      expect(Buffer.isBuffer(res.body)).toBe(true);

      // Verifica magic bytes standard ZIP: PK\x03\x04
      const magicBytes = res.body.subarray(0, 4).toString("hex");
      expect(magicBytes).toBe("504b0304");

      // Decompressione e analisi del contenuto dell'archivio zip tramite JSZip
      const zip = await JSZip.loadAsync(res.body);
      const filesInZip = Object.keys(zip.files);

      // Deve contenere esattamente 3 file (i soli attivi di Scuola A)
      expect(filesInZip).toHaveLength(3);

      // Verifica deduplicazione nomi: 'convenzione.pdf' e 'convenzione_1.pdf' senza sovrascritture
      expect(filesInZip).toContain("convenzione.pdf");
      expect(filesInZip).toContain("progetto.docx");
      expect(filesInZip).toContain("convenzione_1.pdf");

      // NON deve contenere il file disattivato o il file di Scuola B
      expect(filesInZip).not.toContain("vecchio_regolamento.pdf");
      expect(filesInZip).not.toContain("guida_polimi.pdf");

      // Verifica integrità byte-per-byte di ciascun file scompattato
      const unzippedDoc1 = await zip.file("convenzione.pdf").async("nodebuffer");
      expect(unzippedDoc1.equals(pdfData1)).toBe(true);

      const unzippedDoc2 = await zip.file("progetto.docx").async("nodebuffer");
      expect(unzippedDoc2.equals(docxData)).toBe(true);

      const unzippedDoc3 = await zip.file("convenzione_1.pdf").async("nodebuffer");
      expect(unzippedDoc3.equals(pdfData2)).toBe(true);
    });

    test("GET /download-all restituisce 404 se la scuola dello studente non ha alcun documento attivo", async () => {
      const { studentCToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/students/me/school-documents/download-all")
        .set("Authorization", `Bearer ${studentCToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Nessun documento attivo disponibile per il download");
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AC-US10-04: Sicurezza RBAC, isolamento multi-tenant e gestione errori
  // ---------------------------------------------------------------------------
  describe("AC-US10-04 — Sicurezza RBAC, isolamento multi-tenant e gestione errori [INT]", () => {
    test("restituisce 401 per richieste prive di header Authorization o con token non valido", async () => {
      const endpoints = [
        "/api/v1/students/me/school-documents",
        "/api/v1/students/me/school-documents/download-all",
        "/api/v1/students/me/school-documents/60c72b2f9b1d8b2d88f34e8b/download",
      ];

      for (const path of endpoints) {
        const resNoAuth = await request(app).get(path);
        expect(resNoAuth.status).toBe(401);

        const resBadAuth = await request(app).get(path).set("Authorization", "Bearer token-malformato");
        expect(resBadAuth.status).toBe(401);
      }
    });

    test("restituisce 403 se invocato con token di ruolo diverso da student (es. company o school)", async () => {
      const { schoolToken, companyToken } = await createFixtures();

      const endpoints = [
        "/api/v1/students/me/school-documents/download-all",
        "/api/v1/students/me/school-documents/60c72b2f9b1d8b2d88f34e8b/download",
      ];

      for (const path of endpoints) {
        const resSchool = await request(app).get(path).set("Authorization", `Bearer ${schoolToken}`);
        expect(resSchool.status).toBe(403);
        expect(resSchool.body.error).toContain("Utente autenticato con ruolo diverso da Student");

        const resCompany = await request(app).get(path).set("Authorization", `Bearer ${companyToken}`);
        expect(resCompany.status).toBe(403);
        expect(resCompany.body.error).toContain("Utente autenticato con ruolo diverso da Student");
      }
    });

    test("isolamento multi-tenant: studente di Scuola A riceve 403 se tenta di scaricare un documento di Scuola B", async () => {
      const { studentAToken, docB } = await createFixtures();

      const res = await request(app)
        .get(`/api/v1/students/me/school-documents/${docB._id}/download`)
        .set("Authorization", `Bearer ${studentAToken}`);

      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("error", "Accesso non autorizzato al documento della scuola");
    });

    test("documento disattivato (active: false): restituisce 404 Not Found (UC-08 eccezione 2)", async () => {
      const { studentAToken, docAInactive } = await createFixtures();

      const res = await request(app)
        .get(`/api/v1/students/me/school-documents/${docAInactive._id}/download`)
        .set("Authorization", `Bearer ${studentAToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("error", "Documento non trovato");
    });

    test("restituisce 404 per docId non valido o inesistente nel database", async () => {
      const { studentAToken } = await createFixtures();

      const resInvalid = await request(app)
        .get("/api/v1/students/me/school-documents/id-malformato/download")
        .set("Authorization", `Bearer ${studentAToken}`);
      expect(resInvalid.status).toBe(404);
      expect(resInvalid.body).toHaveProperty("error", "Documento non trovato");

      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const resNonExistent = await request(app)
        .get(`/api/v1/students/me/school-documents/${nonExistentId}/download`)
        .set("Authorization", `Bearer ${studentAToken}`);
      expect(resNonExistent.status).toBe(404);
      expect(resNonExistent.body).toHaveProperty("error", "Documento non trovato");
    });
  });
});
