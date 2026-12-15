import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { School } from "../../src/models/school.js";
import { Student } from "../../src/models/student.js";
import { Company } from "../../src/models/company.js";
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
  await Student.deleteMany({});
  await Company.deleteMany({});
  await School.deleteMany({});
});

describe("US-15 – Gestione e caricamento della modulistica scolastica Integration Tests [INT]", () => {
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
    });

    // Azienda per test RBAC
    const company = await Company.create({
      vatNumber: "11223344556",
      name: "TechNova S.r.l.",
      email: "hr@technova.it",
      passwordHash,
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
      company,
      schoolAToken,
      schoolBToken,
      studentAToken,
      companyToken,
    };
  }

  // ---------------------------------------------------------------------------
  // 1. AC-US15-01: Caricamento nuovo documento (POST /api/v1/schools/me/documents)
  // ---------------------------------------------------------------------------
  describe("AC-US15-01 — Caricamento nuovo documento valido [INT]", () => {
    test("restituisce 201 Created caricando un PDF con title, description e active di default true (senza fileData nel JSON)", async () => {
      const { schoolA, schoolAToken } = await createFixtures();

      const fakePdfContent = Buffer.from("Contenuto finto documento PDF per convenzione");

      const res = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "Convenzione Quadro PCTO")
        .field("description", "Modello standard di convenzione scuola-azienda")
        .attach("file", fakePdfContent, "convenzione.pdf");

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("id");
      expect(res.body.title).toBe("Convenzione Quadro PCTO");
      expect(res.body.description).toBe("Modello standard di convenzione scuola-azienda");
      expect(res.body.fileName).toBe("convenzione.pdf");
      expect(res.body.fileSize).toBe(fakePdfContent.length);
      expect(res.body.active).toBe(true);
      expect(res.body.createdAt).toBeDefined();
      expect(res.body.updatedAt).toBeDefined();

      // Verifica rigorosa: il buffer binario fileData NON deve mai essere restituito nel JSON
      expect(res.body.fileData).toBeUndefined();

      // Verifica persistenza sul database
      const savedDoc = await SchoolDocument.findById(res.body.id);
      expect(savedDoc).not.toBeNull();
      expect(savedDoc.schoolId.toString()).toBe(schoolA._id.toString());
      expect(Buffer.from(savedDoc.fileData).equals(fakePdfContent)).toBe(true);
    });

    test("supporta il caricamento di file DOCX e immagini PNG con active impostato esplicitamente a false", async () => {
      const { schoolAToken } = await createFixtures();

      const fakeDocx = Buffer.from("Contenuto binario file DOCX");

      const resDocx = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "Patto Formativo Studente")
        .field("active", "false")
        .attach("file", fakeDocx, "patto.docx");

      expect(resDocx.status).toBe(201);
      expect(resDocx.body.title).toBe("Patto Formativo Studente");
      expect(resDocx.body.fileName).toBe("patto.docx");
      expect(resDocx.body.active).toBe(false);

      const fakePng = Buffer.from("Contenuto binario immagine PNG");

      const resPng = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "Informativa Sicurezza Infografica")
        .attach("file", fakePng, "sicurezza.png");

      expect(resPng.status).toBe(201);
      expect(resPng.body.fileName).toBe("sicurezza.png");
      expect(resPng.body.active).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. AC-US15-02: Validazione input e file (400 Bad Request)
  // ---------------------------------------------------------------------------
  describe("AC-US15-02 — Validazione e gestione errori di caricamento [INT]", () => {
    test("restituisce 400 se manca il titolo del documento o è vuoto", async () => {
      const { schoolAToken } = await createFixtures();
      const fakePdf = Buffer.from("finto pdf");

      const resNoTitle = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .attach("file", fakePdf, "documento.pdf");

      expect(resNoTitle.status).toBe(400);
      expect(resNoTitle.body).toHaveProperty("error", "Il titolo del documento è obbligatorio");

      const resEmptyTitle = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "   ")
        .attach("file", fakePdf, "documento.pdf");

      expect(resEmptyTitle.status).toBe(400);
      expect(resEmptyTitle.body).toHaveProperty("error", "Il titolo del documento è obbligatorio");
    });

    test("restituisce 400 se manca il file allegato", async () => {
      const { schoolAToken } = await createFixtures();

      const res = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "Documento senza allegato");

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error", "File obbligatorio mancante");
    });

    test("restituisce 400 se il formato/estensione del file non appartiene a quelli consentiti (es. .exe o .zip)", async () => {
      const { schoolAToken } = await createFixtures();
      const fakeExe = Buffer.from("finto eseguibile");

      const resExe = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "File Eseguibile")
        .attach("file", fakeExe, "programma.exe");

      expect(resExe.status).toBe(400);
      expect(resExe.body.error).toContain("Formato file non supportato");

      const fakeZip = Buffer.from("finto archivio zip");
      const resZip = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "Archivio Compresso")
        .attach("file", fakeZip, "moduli.zip");

      expect(resZip.status).toBe(400);
      expect(resZip.body.error).toContain("Formato file non supportato");
    });

    test("restituisce 400 se la dimensione del file supera il limite massimo di 10 MB", async () => {
      const { schoolAToken } = await createFixtures();

      // Crea un buffer che supera 10 MB (10 MB + 1024 byte)
      const bigBuffer = Buffer.alloc(10 * 1024 * 1024 + 1024);

      const res = await request(app)
        .post("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "File Troppo Grande")
        .attach("file", bigBuffer, "grandissimo.pdf");

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("limite massimo consentito di 10 MB");
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AC-US15-03: Consultazione elenco documenti della scuola (GET /api/v1/schools/me/documents)
  // ---------------------------------------------------------------------------
  describe("AC-US15-03 — Consultazione elenco documenti della scuola [INT]", () => {
    test("restituisce 200 con array vuoto se la scuola non ha ancora caricato documenti", async () => {
      const { schoolAToken } = await createFixtures();

      const res = await request(app)
        .get("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(0);
    });

    test("restituisce 200 con tutti i documenti della scuola (attivi e disattivati), ordinati per data decrescente e senza fileData", async () => {
      const { schoolA, schoolB, schoolAToken } = await createFixtures();

      const fakePdf = Buffer.from("pdf");

      // Documento 1 Scuola A (attivo)
      const doc1 = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Convenzione",
        fileName: "convenzione.pdf",
        mimeType: "application/pdf",
        fileSize: fakePdf.length,
        fileData: fakePdf,
        active: true,
        createdAt: new Date("2026-09-01"),
      });

      // Documento 2 Scuola A (disattivato, più recente)
      const doc2 = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Registro Presenze",
        fileName: "registro.pdf",
        mimeType: "application/pdf",
        fileSize: fakePdf.length,
        fileData: fakePdf,
        active: false,
        createdAt: new Date("2026-09-10"),
      });

      // Documento Scuola B (non deve apparire nell'elenco di Scuola A)
      await SchoolDocument.create({
        schoolId: schoolB._id,
        title: "Documento Scuola B",
        fileName: "altro.pdf",
        mimeType: "application/pdf",
        fileSize: fakePdf.length,
        fileData: fakePdf,
        active: true,
      });

      const res = await request(app)
        .get("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(2);

      // Ordinamento decrescente (il più recente doc2 per primo)
      expect(res.body[0].id).toBe(doc2._id.toString());
      expect(res.body[0].title).toBe("Registro Presenze");
      expect(res.body[0].active).toBe(false);
      expect(res.body[0].fileData).toBeUndefined();

      expect(res.body[1].id).toBe(doc1._id.toString());
      expect(res.body[1].title).toBe("Convenzione");
      expect(res.body[1].active).toBe(true);
      expect(res.body[1].fileData).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AC-US15-04: Modifica, switch active e visibilità lato studente (PATCH)
  // ---------------------------------------------------------------------------
  describe("AC-US15-04 — Modifica metadati, switch active e visibilità studente [INT]", () => {
    test("modifica titolo, descrizione e switch active da true a false con risposta 200", async () => {
      const { schoolA, schoolAToken } = await createFixtures();

      const doc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Vecchio Titolo",
        description: "Vecchia descrizione",
        fileName: "doc.pdf",
        mimeType: "application/pdf",
        fileSize: 100,
        fileData: Buffer.from("pdf"),
        active: true,
      });

      const res = await request(app)
        .patch(`/api/v1/schools/me/documents/${doc._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({
          title: "Nuovo Titolo Aggiornato",
          description: "Nuova descrizione aggiornata",
          active: false,
        });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Nuovo Titolo Aggiornato");
      expect(res.body.description).toBe("Nuova descrizione aggiornata");
      expect(res.body.active).toBe(false);

      const updated = await SchoolDocument.findById(doc._id);
      expect(updated.title).toBe("Nuovo Titolo Aggiornato");
      expect(updated.active).toBe(false);
    });

    test("consente la sostituzione del file allegato via multipart/form-data con risposta 200", async () => {
      const { schoolA, schoolAToken } = await createFixtures();

      const initialPdf = Buffer.from("vecchio contenuto");
      const doc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Modulo Convenzione",
        fileName: "vecchio.pdf",
        mimeType: "application/pdf",
        fileSize: initialPdf.length,
        fileData: initialPdf,
        active: true,
      });

      const newPdfContent = Buffer.from("nuovo contenuto sostituito");

      const res = await request(app)
        .patch(`/api/v1/schools/me/documents/${doc._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .field("title", "Modulo Convenzione V2")
        .attach("file", newPdfContent, "nuovo_modulo.pdf");

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Modulo Convenzione V2");
      expect(res.body.fileName).toBe("nuovo_modulo.pdf");
      expect(res.body.fileSize).toBe(newPdfContent.length);

      const updated = await SchoolDocument.findById(doc._id);
      expect(updated.fileName).toBe("nuovo_modulo.pdf");
      expect(Buffer.from(updated.fileData).equals(newPdfContent)).toBe(true);
    });

    test("restituisce 400 se si tenta di impostare un titolo vuoto o se non viene inviato alcun campo", async () => {
      const { schoolA, schoolAToken } = await createFixtures();

      const doc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Documento Esistente",
        fileName: "doc.pdf",
        mimeType: "application/pdf",
        fileSize: 50,
        fileData: Buffer.from("pdf"),
        active: true,
      });

      const resEmptyTitle = await request(app)
        .patch(`/api/v1/schools/me/documents/${doc._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ title: "   " });

      expect(resEmptyTitle.status).toBe(400);
      expect(resEmptyTitle.body.error).toContain("non può essere vuoto");

      const resNoFields = await request(app)
        .patch(`/api/v1/schools/me/documents/${doc._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({});

      expect(resNoFields.status).toBe(400);
      expect(resNoFields.body.error).toContain("Nessun dato fornito");
    });

    test("integrazione end-to-end con US-06: lo studente vede SOLO i documenti active: true", async () => {
      const { schoolA, schoolAToken, studentAToken } = await createFixtures();

      const fakePdf = Buffer.from("pdf-studente");

      const activeDoc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Convenzione Attiva",
        fileName: "attiva.pdf",
        mimeType: "application/pdf",
        fileSize: fakePdf.length,
        fileData: fakePdf,
        active: true,
      });

      const inactiveDoc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Convenzione Disattivata",
        fileName: "disattivata.pdf",
        mimeType: "application/pdf",
        fileSize: fakePdf.length,
        fileData: fakePdf,
        active: false,
      });

      // 1. Lo studente di Scuola A consulta la modulistica
      const resStudent1 = await request(app)
        .get("/api/v1/students/me/school-documents")
        .set("Authorization", `Bearer ${studentAToken}`);

      expect(resStudent1.status).toBe(200);
      expect(resStudent1.body.documents).toHaveLength(1);
      expect(resStudent1.body.documents[0].id).toBe(activeDoc._id.toString());

      // 2. La scuola riattiva il secondo documento
      await request(app)
        .patch(`/api/v1/schools/me/documents/${inactiveDoc._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ active: true });

      // 3. Lo studente ora vede entrambi i documenti attivi
      const resStudent2 = await request(app)
        .get("/api/v1/students/me/school-documents")
        .set("Authorization", `Bearer ${studentAToken}`);

      expect(resStudent2.status).toBe(200);
      expect(resStudent2.body.documents).toHaveLength(2);
    });
  });

  // ---------------------------------------------------------------------------
  // 5. AC-US15-05: Download di verifica ed eliminazione definitiva
  // ---------------------------------------------------------------------------
  describe("AC-US15-05 — Download di verifica ed eliminazione [INT]", () => {
    test("GET /:documentId/download restituisce 200 con payload binario, Content-Type e Content-Disposition corretti", async () => {
      const { schoolA, schoolAToken } = await createFixtures();

      const binaryContent = Buffer.from("Contenuto binario originale del modulo di convenzione");
      const doc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Modulo Convenzione",
        fileName: "convenzione_originale.pdf",
        mimeType: "application/pdf",
        fileSize: binaryContent.length,
        fileData: binaryContent,
        active: true,
      });

      const res = await request(app)
        .get(`/api/v1/schools/me/documents/${doc._id}/download`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("application/pdf");
      expect(res.headers["content-disposition"]).toContain('attachment; filename="convenzione_originale.pdf"');
      expect(res.headers["content-length"]).toBe(String(binaryContent.length));
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body).toEqual(binaryContent);
    });

    test("DELETE /:documentId elimina definitivamente il documento restituendo 200", async () => {
      const { schoolA, schoolAToken } = await createFixtures();

      const doc = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Documento Da Cancellare",
        fileName: "da_eliminare.pdf",
        mimeType: "application/pdf",
        fileSize: 10,
        fileData: Buffer.from("123"),
        active: true,
      });

      const res = await request(app)
        .delete(`/api/v1/schools/me/documents/${doc._id}`)
        .set("Authorization", `Bearer ${schoolAToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("message", "Documento eliminato con successo");
      expect(res.body).toHaveProperty("id", doc._id.toString());

      // Verifica rimozione definitiva dal database
      const checkDoc = await SchoolDocument.findById(doc._id);
      expect(checkDoc).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // 6. AC-US15-06: Sicurezza RBAC, isolamento multi-tenant e 404
  // ---------------------------------------------------------------------------
  describe("AC-US15-06 — Sicurezza RBAC e isolamento multi-tenant [INT]", () => {
    test("restituisce 401 per richieste prive di header Authorization o con token malformato", async () => {
      const endpoints = [
        { method: "get", path: "/api/v1/schools/me/documents" },
        { method: "post", path: "/api/v1/schools/me/documents" },
        { method: "patch", path: "/api/v1/schools/me/documents/60c72b2f9b1d8b2d88f34e5d" },
        { method: "get", path: "/api/v1/schools/me/documents/60c72b2f9b1d8b2d88f34e5d/download" },
        { method: "delete", path: "/api/v1/schools/me/documents/60c72b2f9b1d8b2d88f34e5d" },
      ];

      for (const ep of endpoints) {
        const resNoAuth = await request(app)[ep.method](ep.path);
        expect(resNoAuth.status).toBe(401);

        const resBadAuth = await request(app)[ep.method](ep.path).set(
          "Authorization",
          "Bearer token-malformato"
        );
        expect(resBadAuth.status).toBe(401);
      }
    });

    test("restituisce 403 se invocato con token di ruolo non scuola (student o company)", async () => {
      const { studentAToken, companyToken } = await createFixtures();

      const resStudent = await request(app)
        .get("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${studentAToken}`);
      expect(resStudent.status).toBe(403);
      expect(resStudent.body.error).toContain("Utente autenticato con ruolo diverso da School");

      const resCompany = await request(app)
        .get("/api/v1/schools/me/documents")
        .set("Authorization", `Bearer ${companyToken}`);
      expect(resCompany.status).toBe(403);
      expect(resCompany.body.error).toContain("Utente autenticato con ruolo diverso da School");
    });

    test("isolamento multi-tenant: Scuola B riceve 403 se tenta di modificare, scaricare o eliminare un documento di Scuola A", async () => {
      const { schoolA, schoolBToken } = await createFixtures();

      const docA = await SchoolDocument.create({
        schoolId: schoolA._id,
        title: "Documento Riservato Scuola A",
        fileName: "privato_scuolaA.pdf",
        mimeType: "application/pdf",
        fileSize: 100,
        fileData: Buffer.from("pdf riservato scuola A"),
        active: true,
      });

      // Tentativo PATCH da Scuola B
      const resPatch = await request(app)
        .patch(`/api/v1/schools/me/documents/${docA._id}`)
        .set("Authorization", `Bearer ${schoolBToken}`)
        .send({ title: "Titolo Malizioso da Scuola B" });
      expect(resPatch.status).toBe(403);
      expect(resPatch.body).toHaveProperty(
        "error",
        "Accesso non autorizzato al documento della scuola"
      );

      // Tentativo DOWNLOAD da Scuola B
      const resDownload = await request(app)
        .get(`/api/v1/schools/me/documents/${docA._id}/download`)
        .set("Authorization", `Bearer ${schoolBToken}`);
      expect(resDownload.status).toBe(403);
      expect(resDownload.body).toHaveProperty(
        "error",
        "Accesso non autorizzato al documento della scuola"
      );

      // Tentativo DELETE da Scuola B
      const resDelete = await request(app)
        .delete(`/api/v1/schools/me/documents/${docA._id}`)
        .set("Authorization", `Bearer ${schoolBToken}`);
      expect(resDelete.status).toBe(403);
      expect(resDelete.body).toHaveProperty(
        "error",
        "Accesso non autorizzato al documento della scuola"
      );

      // Verifica che il documento di Scuola A non sia stato intaccato
      const checkDoc = await SchoolDocument.findById(docA._id);
      expect(checkDoc).not.toBeNull();
      expect(checkDoc.title).toBe("Documento Riservato Scuola A");
    });

    test("restituisce 404 per documentId non valido o inesistente su PATCH, DOWNLOAD e DELETE", async () => {
      const { schoolAToken } = await createFixtures();

      const invalidId = "id-non-valido";
      const nonExistentId = new mongoose.Types.ObjectId().toString();

      // Test con ID non valido (formato errato)
      const resPatchInvalid = await request(app)
        .patch(`/api/v1/schools/me/documents/${invalidId}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ title: "Titolo" });
      expect(resPatchInvalid.status).toBe(404);
      expect(resPatchInvalid.body).toHaveProperty("error", "Documento non trovato");

      const resDownloadInvalid = await request(app)
        .get(`/api/v1/schools/me/documents/${invalidId}/download`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDownloadInvalid.status).toBe(404);

      const resDeleteInvalid = await request(app)
        .delete(`/api/v1/schools/me/documents/${invalidId}`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDeleteInvalid.status).toBe(404);

      // Test con ID valido ma inesistente nel database
      const resPatchNonExistent = await request(app)
        .patch(`/api/v1/schools/me/documents/${nonExistentId}`)
        .set("Authorization", `Bearer ${schoolAToken}`)
        .send({ title: "Titolo" });
      expect(resPatchNonExistent.status).toBe(404);
      expect(resPatchNonExistent.body).toHaveProperty("error", "Documento non trovato");

      const resDownloadNonExistent = await request(app)
        .get(`/api/v1/schools/me/documents/${nonExistentId}/download`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDownloadNonExistent.status).toBe(404);

      const resDeleteNonExistent = await request(app)
        .delete(`/api/v1/schools/me/documents/${nonExistentId}`)
        .set("Authorization", `Bearer ${schoolAToken}`);
      expect(resDeleteNonExistent.status).toBe(404);
    });
  });
});
