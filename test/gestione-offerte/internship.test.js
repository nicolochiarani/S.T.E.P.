import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Internship } from "../../src/models/internship.js";
import { Company } from "../../src/models/company.js";
import { signToken } from "../../src/utils/crypto.js";

let mongoServer;
let companyToken;
let studentToken;
let companyId = "60c72b2f9b1d8b2d88f34e5b";
let studentId = "60c72b2f9b1d8b2d88f34e5c";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);

  // Creazione dei token di prova
  companyToken = signToken({
    id: companyId,
    email: "test@company.it",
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
});

describe("US-11 – Creazione e pubblicazione delle offerte di tirocinio", () => {
  test("POST /api/v1/internships crea con successo un'offerta valida (AC-US11-01, AC-US11-04)", async () => {
    const res = await request(app)
      .post("/api/v1/internships")
      .set("Authorization", `Bearer ${companyToken}`)
      .field("title", "Sviluppatore Web Junior")
      .field("description", "Cerchiamo uno studente motivato.")
      .field("activities", "Sviluppo componenti frontend Vue 3.")
      .field("requirements", "HTML, CSS, JavaScript.")
      .field("startDate", "2027-03-01")
      .field("endDate", "2027-08-31")
      .field("availableSpots", 2)
      .field("target", "university")
      .field("workMode", "hybrid")
      .field("sector", "Informatica")
      .field("keywords", JSON.stringify(["Vue", "VUE", "javascript"]))
      .attach(
        "coverImage",
        Buffer.from("finta-immagine-jpg"),
        "cover.jpg"
      )
      .attach(
        "attachments",
        Buffer.from("finto-documento-pdf"),
        "allegato1.pdf"
      );

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("message", "Offerta di tirocinio creata e pubblicata con successo");
    expect(res.body).toHaveProperty("internship");

    const internship = res.body.internship;
    expect(internship.title).toBe("Sviluppatore Web Junior");
    expect(internship.availableSpots).toBe(2);
    expect(internship.target).toBe("university");
    expect(internship.workMode).toBe("hybrid");
    expect(internship.status).toBe("active");

    // Verifica normalizzazione keywords (lowercase, senza duplicati)
    expect(internship.keywords).toContain("vue");
    expect(internship.keywords).toContain("javascript");
    expect(internship.keywords.length).toBe(2); // VUE e Vue collassano in 'vue'

    // Verifica presenza metadati file senza buffer grezzo
    expect(internship.coverImage).toBeDefined();
    expect(internship.coverImage.filename).toBe("cover.jpg");
    expect(internship.coverImage).not.toHaveProperty("data");

    expect(internship.attachments.length).toBe(1);
    expect(internship.attachments[0].filename).toBe("allegato1.pdf");
    expect(internship.attachments[0]).not.toHaveProperty("data");

    // Verifica persistenza su database
    const dbInternship = await Internship.findOne({ title: "Sviluppatore Web Junior" });
    expect(dbInternship).not.toBeNull();
    expect(dbInternship.companyId.toString()).toBe(companyId);
    expect(dbInternship.coverImage.data).toBeDefined(); // su DB i dati binari ci sono
  });

  test("POST /api/v1/internships restituisce 400 se mancano campi obbligatori (AC-US11-03)", async () => {
    const res = await request(app)
      .post("/api/v1/internships")
      .set("Authorization", `Bearer ${companyToken}`)
      .field("title", "Titolo")
      // Manca description
      .field("activities", "Attività")
      .field("requirements", "Requisiti")
      .field("startDate", "2027-03-01")
      .field("endDate", "2027-08-31")
      .field("availableSpots", 1)
      .field("target", "university")
      .field("workMode", "hybrid")
      .field("sector", "Informatica");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Campi obbligatori mancanti");
  });

  test("POST /api/v1/internships restituisce 400 se la data di fine è antecedente a inizio (AC-US11-03)", async () => {
    const res = await request(app)
      .post("/api/v1/internships")
      .set("Authorization", `Bearer ${companyToken}`)
      .field("title", "Titolo")
      .field("description", "Descrizione")
      .field("activities", "Attività")
      .field("requirements", "Requisiti")
      .field("startDate", "2027-08-31")
      .field("endDate", "2027-03-01") // incoerente
      .field("availableSpots", 1)
      .field("target", "university")
      .field("workMode", "hybrid")
      .field("sector", "Informatica");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty(
      "error",
      "La data di fine tirocinio non può essere antecedente alla data di inizio"
    );
  });

  test("POST /api/v1/internships restituisce 400 se i file hanno formato non supportato (AC-US11-03)", async () => {
    const res = await request(app)
      .post("/api/v1/internships")
      .set("Authorization", `Bearer ${companyToken}`)
      .field("title", "Titolo")
      .field("description", "Descrizione")
      .field("activities", "Attività")
      .field("requirements", "Requisiti")
      .field("startDate", "2027-03-01")
      .field("endDate", "2027-08-31")
      .field("availableSpots", 1)
      .field("target", "university")
      .field("workMode", "hybrid")
      .field("sector", "Informatica")
      .attach(
        "coverImage",
        Buffer.from("finto-eseguibile"),
        "test.exe" // formato immagine non valido
      );

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("Formato immagine di copertina non valido");
  });

  test("POST /api/v1/internships restituisce 401 se manca l'autenticazione (AC-US11-05)", async () => {
    const res = await request(app)
      .post("/api/v1/internships")
      .field("title", "Titolo");

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error", "Token JWT mancante o non valido");
  });

  test("POST /api/v1/internships restituisce 403 se l'utente non ha ruolo Company (AC-US11-05)", async () => {
    const res = await request(app)
      .post("/api/v1/internships")
      .set("Authorization", `Bearer ${studentToken}`)
      .field("title", "Titolo")
      .field("description", "Descrizione")
      .field("activities", "Attività")
      .field("requirements", "Requisiti")
      .field("startDate", "2027-03-01")
      .field("endDate", "2027-08-31")
      .field("availableSpots", 1)
      .field("target", "university")
      .field("workMode", "hybrid")
      .field("sector", "Informatica");

    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty("error", "Utente autenticato con ruolo diverso da Company");
  });
});
