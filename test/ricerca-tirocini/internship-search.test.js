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
let otherToken; // ad es. ruolo Company per testare il 403
let studentId = "60c72b2f9b1d8b2d88f34e5c";
let companyId = "60c72b2f9b1d8b2d88f34e5b";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);

  // Token studente autorizzato
  studentToken = signToken({
    id: studentId,
    email: "mario.rossi@studenti.it",
    role: "student",
  });

  // Token azienda (non autorizzato per la ricerca studenti)
  otherToken = signToken({
    id: companyId,
    email: "info@techcompany.it",
    role: "company",
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Student.deleteMany({});
  await Internship.deleteMany({});
  await Company.deleteMany({});
});

describe("US-08 – Ricerca Avanzata, per Keyword e Intelligente (IA) dei Tirocini", () => {
  
  // ========================================================
  // 1. Controllo Permessi ed Errori (AC-US08-05)
  // ========================================================
  describe("Controllo Permessi (401, 403, 200)", () => {
    test("GET /api/v1/internships/search restituisce 401 se il token non è fornito", async () => {
      const res = await request(app).get("/api/v1/internships/search");
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("error", "Token JWT mancante o non valido");
    });

    test("GET /api/v1/internships/search restituisce 403 se l'utente non ha ruolo Student", async () => {
      const res = await request(app)
        .get("/api/v1/internships/search")
        .set("Authorization", `Bearer ${otherToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("error", "Utente autenticato con ruolo diverso da Student");
    });

    test("GET /api/v1/internships/search restituisce 400 in caso di data di inizio malformata", async () => {
      // Crea il profilo studente per non bloccarsi al 404
      await Student.create({
        _id: studentId,
        email: "mario.rossi@studenti.it",
        name: "Mario",
        surname: "Rossi",
        birthDate: new Date("2002-05-14"),
        degreeCourse: "Informatica",
        targetLevel: "triennale",
        schoolId: new mongoose.Types.ObjectId(),
      });

      const res = await request(app)
        .get("/api/v1/internships/search?startDate=data-non-valida")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Formato data inizio");
    });

    test("GET /api/v1/internships/search restituisce 400 in caso di data di fine malformata", async () => {
      await Student.create({
        _id: studentId,
        email: "mario.rossi@studenti.it",
        name: "Mario",
        surname: "Rossi",
        birthDate: new Date("2002-05-14"),
        degreeCourse: "Informatica",
        targetLevel: "triennale",
        schoolId: new mongoose.Types.ObjectId(),
      });

      const res = await request(app)
        .get("/api/v1/internships/search?endDate=data-non-valida")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Formato data fine");
    });
  });

  // ========================================================
  // 2. Consigli IA da Profilo Studente (AC-US08-01)
  // ========================================================
  describe("Raccomandazioni Intelligenti IA", () => {
    test("Restituisce le offerte attive ordinate per compatibilità IA con il profilo dello studente se non ci sono filtri espliciti", async () => {
      // 1. Crea il profilo studente con bio mirata su sviluppo web / Vue
      await Student.create({
        _id: studentId,
        email: "mario.rossi@studenti.it",
        name: "Mario",
        surname: "Rossi",
        birthDate: new Date("2002-05-14"),
        degreeCourse: "Informatica",
        targetLevel: "triennale",
        schoolId: new mongoose.Types.ObjectId(),
        description: "Studente appassionato di sviluppo web frontend con Vue.js e programmazione Javascript.",
      });

      // 2. Crea tre offerte di tirocinio:
      // - Offerta A: Super compatibile (titolo web developer, keyword vue, descrizione frontend)
      // - Offerta B: Compatibile ma meno (titolo generico, descrizione programmazione, target differente)
      // - Offerta C: Non compatibile (settore chimico / biologia)
      await Internship.create([
        {
          companyId: new mongoose.Types.ObjectId(),
          title: "Sviluppatore Web Junior",
          description: "Opportunità eccezionale per imparare lo sviluppo di interfacce web moderne con Vue.js.",
          activities: "Scrittura di codice frontend, testing e debug.",
          requirements: "Conoscenze di HTML, CSS e base di Javascript.",
          startDate: new Date("2027-03-01"),
          endDate: new Date("2027-08-31"),
          availableSpots: 2,
          target: "university",
          workMode: "hybrid",
          sector: "Informatica",
          keywords: ["vue", "javascript", "frontend"],
          status: "active",
        },
        {
          companyId: new mongoose.Types.ObjectId(),
          title: "Tirocinio in Laboratorio Chimico",
          description: "Analisi di laboratorio, sintesi e classificazione di campioni chimici organici.",
          activities: "Utilizzo di provette, spettrometri e stesura report chimici.",
          requirements: "Conoscenze avanzate di chimica analitica.",
          startDate: new Date("2027-03-01"),
          endDate: new Date("2027-08-31"),
          availableSpots: 1,
          target: "both",
          workMode: "onsite",
          sector: "Chimica",
          keywords: ["laboratorio", "analisi", "chimica"],
          status: "active",
        },
        {
          companyId: new mongoose.Types.ObjectId(),
          title: "Sistemista di Rete Junior",
          description: "Supporto alla manutenzione dei server aziendali, reti locali e database.",
          activities: "Configurazione router, switch e gestione backup su database SQL.",
          requirements: "Nozioni di base sulle reti di calcolatori e Linux.",
          startDate: new Date("2027-03-01"),
          endDate: new Date("2027-08-31"),
          availableSpots: 1,
          target: "university",
          workMode: "onsite",
          sector: "Informatica",
          keywords: ["networking", "server", "linux"],
          status: "active",
        }
      ]);

      const res = await request(app)
        .get("/api/v1/internships/search")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("isAiRecommended", true);
      expect(res.body).toHaveProperty("internships");
      expect(res.body.internships.length).toBe(3);

      // L'offerta "Sviluppatore Web Junior" (Informatica / Vue / Javascript) deve essere la prima (più compatibile con lo studente)
      expect(res.body.internships[0].title).toBe("Sviluppatore Web Junior");
      
      // L'offerta "Sistemista di Rete Junior" (settore Informatica) deve essere la seconda
      expect(res.body.internships[1].title).toBe("Sistemista di Rete Junior");
      
      // L'offerta "Laboratorio Chimico" (chimica) deve essere l'ultima (incompatibile con il percorso Informatica dello studente)
      expect(res.body.internships[2].title).toBe("Tirocinio in Laboratorio Chimico");

      // Verifica che non siano esposte percentuali numeriche nella risposta
      expect(res.body.internships[0]).not.toHaveProperty("score");
      expect(res.body.internships[0]).not.toHaveProperty("aiScore");
      expect(res.body.internships[0]).not.toHaveProperty("textScore");
    });
  });

  // ========================================================
  // 3. Ricerca per Keyword e Linguaggio Naturale (AC-US08-02)
  // ========================================================
  describe("Ricerca per Parole Chiave / Linguaggio Naturale", () => {
    test("Filtra correttamente e posiziona prima i tirocini con match diretto e parziale rispetto alle parole chiave", async () => {
      await Student.create({
        _id: studentId,
        email: "mario.rossi@studenti.it",
        name: "Mario",
        surname: "Rossi",
        birthDate: new Date("2002-05-14"),
        degreeCourse: "Informatica",
        targetLevel: "triennale",
        schoolId: new mongoose.Types.ObjectId(),
      });

      await Internship.create([
        {
          companyId: new mongoose.Types.ObjectId(),
          title: "Sviluppatore React Junior",
          description: "Sei appassionato di React? Unisciti a noi per sviluppare interfacce single-page app.",
          activities: "Sviluppo componenti.",
          requirements: "HTML e Javascript.",
          startDate: new Date("2027-03-01"),
          endDate: new Date("2027-08-31"),
          availableSpots: 1,
          target: "university",
          workMode: "remote",
          sector: "Informatica",
          keywords: ["react", "frontend"],
          status: "active",
        },
        {
          companyId: new mongoose.Types.ObjectId(),
          title: "Copywriter di Contenuti",
          description: "Cerchiamo un copywriter per la stesura di articoli di tecnologia e post social.",
          activities: "Scrittura blog.",
          requirements: "Ottimo italiano.",
          startDate: new Date("2027-03-01"),
          endDate: new Date("2027-08-31"),
          availableSpots: 2,
          target: "both",
          workMode: "remote",
          sector: "Marketing",
          keywords: ["copywriting", "social"],
          status: "active",
        }
      ]);

      // Eseguiamo la ricerca per parola chiave "react"
      const res = await request(app)
        .get("/api/v1/internships/search?q=react")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.isAiRecommended).toBe(false); // Ricerca esplicita attiva
      expect(res.body.internships.length).toBe(1);
      expect(res.body.internships[0].title).toBe("Sviluppatore React Junior");
    });
  });

  // ========================================================
  // 4. Combinazione dei Filtri Avanzati in AND (AC-US08-03)
  // ========================================================
  describe("Combinazione di Filtri Avanzati", () => {
    test("Filtra con successo combinando in AND targetLevel, sector, workMode, location, date e disponibili", async () => {
      await Student.create({
        _id: studentId,
        email: "mario.rossi@studenti.it",
        name: "Mario",
        surname: "Rossi",
        birthDate: new Date("2002-05-14"),
        degreeCourse: "Informatica",
        targetLevel: "triennale",
        schoolId: new mongoose.Types.ObjectId(),
      });

      await Internship.create([
        {
          companyId: new mongoose.Types.ObjectId(),
          title: "Sviluppatore Backend Python",
          description: "Sviluppo backend in Django.",
          activities: "API REST.",
          requirements: "Python.",
          startDate: new Date("2027-04-01"),
          endDate: new Date("2027-09-01"),
          availableSpots: 2,
          target: "university",
          workMode: "remote",
          sector: "Informatica",
          location: "Torino",
          status: "active",
        },
        {
          // Questa offerta non corrisponde perche' ha availableSpots = 0
          companyId: new mongoose.Types.ObjectId(),
          title: "Sviluppatore Python Esaurito",
          description: "Sviluppo backend in Django.",
          activities: "API REST.",
          requirements: "Python.",
          startDate: new Date("2027-04-01"),
          endDate: new Date("2027-09-01"),
          availableSpots: 0,
          target: "university",
          workMode: "remote",
          sector: "Informatica",
          location: "Torino",
          status: "active",
        },
        {
          // Questa offerta non corrisponde perche' ha workMode = onsite
          companyId: new mongoose.Types.ObjectId(),
          title: "Sviluppatore Python Onsite",
          description: "Sviluppo backend.",
          activities: "Sviluppo.",
          requirements: "Python.",
          startDate: new Date("2027-04-01"),
          endDate: new Date("2027-09-01"),
          availableSpots: 1,
          target: "university",
          workMode: "onsite",
          sector: "Informatica",
          location: "Torino",
          status: "active",
        }
      ]);

      // Interroghiamo combinando in AND i filtri:
      // targetLevel = Università (corrisponde a target = university)
      // sector = Informatica
      // workMode = remoto (corrisponde a remote)
      // location = Torino
      // startDate = 2027-03-01 (torino python ha 2027-04-01, quindi gte corrisponde)
      // endDate = 2027-10-01 (torino python ha 2027-09-01, quindi lte corrisponde)
      // onlyAvailable = true (filtra fuori quello con spots = 0)
      const res = await request(app)
        .get(
          "/api/v1/internships/search?targetLevel=Università&sector=Informatica&workMode=remoto&location=Torino&startDate=2027-03-01&endDate=2027-10-01&onlyAvailable=true"
        )
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.internships.length).toBe(1);
      expect(res.body.internships[0].title).toBe("Sviluppatore Backend Python");
      expect(res.body.internships[0].workMode).toBe("remoto");
      expect(res.body.internships[0].location).toBe("Torino");
      expect(res.body.internships[0].availableSpots).toBe(2);
    });
  });
});
