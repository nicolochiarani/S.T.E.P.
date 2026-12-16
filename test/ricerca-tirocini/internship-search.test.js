import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Internship } from "../../src/models/internship.js";
import { Student } from "../../src/models/student.js";
import { Company } from "../../src/models/company.js";
import { signToken } from "../../src/utils/crypto.js";

let mongoServer;
let studentToken;
let companyToken;
let adminToken; // Ruolo invalido
let studentId = "60c72b2f9b1d8b2d88f34e5c";
let companyId = "60c72b2f9b1d8b2d88f34e5b";
let schoolId = "60c72b2f9b1d8b2d88f34e5a";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);

  // Token validi
  studentToken = signToken({
    id: studentId,
    email: "mario.rossi@itismarconi.edu",
    role: "student",
  });

  companyToken = signToken({
    id: companyId,
    email: "hr@technova.it",
    role: "company",
  });

  adminToken = signToken({
    id: "60c72b2f9b1d8b2d88f34e5d",
    email: "admin@step.it",
    role: "admin",
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Internship.deleteMany({});
  await Student.deleteMany({});
  await Company.deleteMany({});

  // Creiamo lo studente nel DB per consentire l'analisi del profilo
  await Student.create({
    _id: studentId,
    email: "mario.rossi@itismarconi.edu",
    name: "Mario",
    surname: "Rossi",
    birthDate: new Date("2002-05-14"),
    degreeCourse: "Informatica e Telecomunicazioni",
    targetLevel: "diploma",
    schoolId: schoolId,
    role: "student",
    description: "Studente appassionato di sviluppo web, in particolare JavaScript, Vue e frontend.",
  });

  // Creiamo l'azienda
  await Company.create({
    _id: companyId,
    vatNumber: "12345678901",
    name: "TechNova Srl",
    email: "hr@technova.it",
    passwordHash: "passwordHash123",
    role: "company",
    location: "Milano (MI)",
  });
});

describe("US-08 – Ricerca Avanzata, per Keyword e Intelligente (IA) dei Tirocini", () => {
  
  test("GET /api/v1/internships/search - Consigliati IA (senza filtri espliciti) restituisce e ordina per affinità con lo studente (AC-US08-01, AC-US08-04)", async () => {
    // Creiamo due tirocini attivi: uno affine allo studente (Informatica/Vue) e uno non affine (Meccanica)
    const offertaAffine = await Internship.create({
      companyId: companyId,
      title: "Sviluppatore Web Frontend Vue",
      description: "Cerchiamo un tirocinante per sviluppo app web in Vue 3 e JS.",
      activities: "Sviluppo componenti e test.",
      requirements: "Conoscenza di HTML, CSS, JavaScript.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      totalSpots: 2,
      target: "high_school", // diploma
      workMode: "hybrid",
      sector: "Informatica",
      keywords: ["vue", "frontend", "web"],
      status: "active",
      location: "Milano (MI)",
    });

    const offertaNonAffine = await Internship.create({
      companyId: companyId,
      title: "Manutentore Meccanico",
      description: "Tirocinio in officina meccanica per macchine a controllo numerico.",
      activities: "Manutenzione e programmazione base CNC.",
      requirements: "Basi di disegno tecnico.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 1,
      totalSpots: 1,
      target: "high_school",
      workMode: "onsite",
      sector: "Meccanica",
      keywords: ["meccanica", "officina"],
      status: "active",
      location: "Bologna (BO)",
    });

    const res = await request(app)
      .get("/api/v1/internships/search")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("isAiRecommended", true);
    expect(res.body).toHaveProperty("internships");
    expect(Array.isArray(res.body.internships)).toBe(true);
    expect(res.body.internships.length).toBe(2);

    // L'offerta affine (Informatica/Vue) deve comparire per prima a causa dell'ordinamento IA
    expect(res.body.internships[0].id).toBe(offertaAffine._id.toString());
    expect(res.body.internships[0].title).toBe("Sviluppatore Web Frontend Vue");
    expect(res.body.internships[1].id).toBe(offertaNonAffine._id.toString());
    expect(res.body.internships[1].title).toBe("Manutentore Meccanico");
  });

  test("GET /api/v1/internships/search - Ricerca esplicita q normalizza e ordina prima per rilevanza (AC-US08-02)", async () => {
    const o1 = await Internship.create({
      companyId: companyId,
      title: "Sviluppatore Node.js Backend",
      description: "Creazione API REST in Node.",
      activities: "Attività backend.",
      requirements: "Node.js e MongoDB.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 1,
      target: "high_school",
      workMode: "remote",
      sector: "Informatica",
      keywords: ["backend", "node"],
      status: "active",
    });

    await Internship.create({
      companyId: companyId,
      title: "Segretario Amministrativo",
      description: "Lavoro d'ufficio e gestione documenti.",
      activities: "Supporto segreteria.",
      requirements: "Pacchetto Office.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 1,
      target: "high_school",
      workMode: "onsite",
      sector: "Amministrazione",
      keywords: ["ufficio", "amministrazione"],
      status: "active",
    });

    const res = await request(app)
      .get("/api/v1/internships/search?q=Sviluppatore Node")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("isAiRecommended", false);
    expect(res.body.internships.length).toBeGreaterThan(0);
    expect(res.body.internships[0].id).toBe(o1._id.toString());
    expect(res.body.internships[0].title).toBe("Sviluppatore Node.js Backend");
  });

  test("GET /api/v1/internships/search - Filtri in AND restringono la ricerca correttamente (AC-US08-03)", async () => {
    await Internship.create({
      companyId: companyId,
      title: "Sviluppatore Vue",
      description: "Lavoro a Milano.",
      activities: "Attività.",
      requirements: "Requisiti.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      target: "high_school",
      workMode: "hybrid",
      sector: "Informatica",
      location: "Milano (MI)",
      status: "active",
    });

    await Internship.create({
      companyId: companyId,
      title: "Sviluppatore React",
      description: "Lavoro a Roma.",
      activities: "Attività.",
      requirements: "Requisiti.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      target: "high_school",
      workMode: "hybrid",
      sector: "Informatica",
      location: "Roma (RM)",
      status: "active",
    });

    const res = await request(app)
      .get("/api/v1/internships/search?location=Milano&sector=Informatica")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.internships.length).toBe(1);
    expect(res.body.internships[0].location).toContain("Milano");
  });

  test("GET /api/v1/internships/search - Esclude offerte archiviate (retrocompatibilità)", async () => {
    await Internship.create({
      companyId: companyId,
      title: "Offerta Attiva",
      description: "Descrizione.",
      activities: "Attività.",
      requirements: "Requisiti.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      target: "high_school",
      workMode: "hybrid",
      sector: "Informatica",
      status: "active",
    });

    await Internship.create({
      companyId: companyId,
      title: "Offerta Archiviata",
      description: "Descrizione.",
      activities: "Attività.",
      requirements: "Requisiti.",
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-08-31"),
      availableSpots: 2,
      target: "high_school",
      workMode: "hybrid",
      sector: "Informatica",
      status: "archived",
    });

    const res = await request(app)
      .get("/api/v1/internships/search")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.internships.length).toBe(1);
    expect(res.body.internships[0].title).toBe("Offerta Attiva");
  });

  test("GET /api/v1/internships/search - Restituisce 400 se le date sono malformate o non coerenti (AC-US08-03)", async () => {
    const res = await request(app)
      .get("/api/v1/internships/search?startDate=2027-08-31&endDate=2027-03-01")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "La data di inizio non può essere successiva alla data di fine");
  });

  test("GET /api/v1/internships/search - Blocca l'accesso per utenti non autenticati (401) o ruolo diverso da Student (403) (AC-US08-05)", async () => {
    const res401 = await request(app)
      .get("/api/v1/internships/search");
    expect(res401.status).toBe(401);

    const res403 = await request(app)
      .get("/api/v1/internships/search")
      .set("Authorization", `Bearer ${companyToken}`);
    expect(res403.status).toBe(403);
  });

});
