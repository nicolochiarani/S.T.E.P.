import mongoose from "mongoose";
import { hashPassword } from "./crypto.js";
import { School } from "../models/school.js";
import { Company } from "../models/company.js";
import { Student } from "../models/student.js";
import { Internship } from "../models/internship.js";
import { Application } from "../models/application.js";
import { SchoolDocument } from "../models/schoolDocument.js";

const DEMO_STUDENT_EMAIL = "mario.rossi@itismarconi.edu";

// Data relativa a oggi, utile per rendere coerenti periodi e storico delle candidature
function daysFromNow(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

async function seedDemoData() {
  const existingStudent = await Student.findOne({ email: DEMO_STUDENT_EMAIL });
  if (existingStudent) {
    console.log("[dev] Dati dimostrativi già presenti, seed saltato.");
    return;
  }

  const school = await School.create({
    vatNumber: "01234567890",
    name: "Istituto Tecnico G. Marconi",
    schoolType: "superiore",
    domain: "itismarconi.edu",
    email: "segreteria@itismarconi.edu",
    passwordHash: await hashPassword("Scuola123!"),
    description: "Istituto tecnico con indirizzi Informatica e Telecomunicazioni.",
  });

  const company = await Company.create({
    vatNumber: "12345678903",
    name: "TechNova Srl",
    email: "hr@technova.it",
    passwordHash: await hashPassword("Azienda123!"),
    description: "Azienda software specializzata in applicazioni web e dati.",
  });

  const internshipOne = await Internship.create({
    companyId: company._id,
    title: "Sviluppatore Web Frontend",
    description: "Affiancamento al team frontend nella realizzazione di interfacce web.",
    activities: "Sviluppo di componenti UI, integrazione API REST e test manuali.",
    requirements: "Conoscenze base di HTML, CSS e JavaScript.",
    startDate: daysFromNow(10),
    endDate: daysFromNow(70),
    availableSpots: 3,
    target: "both",
    workMode: "hybrid",
    sector: "Informatica",
    keywords: ["javascript", "vue", "frontend"],
  });

  const internshipTwo = await Internship.create({
    companyId: company._id,
    title: "Assistente Data Analyst",
    description: "Supporto all'analisi dei dati aziendali e alla preparazione di report.",
    activities: "Pulizia dataset, query SQL e creazione di dashboard.",
    requirements: "Basi di statistica e foglio di calcolo.",
    startDate: daysFromNow(15),
    endDate: daysFromNow(90),
    availableSpots: 2,
    target: "university",
    workMode: "remote",
    sector: "Data & Analytics",
    keywords: ["sql", "dati", "dashboard"],
  });

  const internshipThree = await Internship.create({
    companyId: company._id,
    title: "Tecnico di Laboratorio Informatico",
    description: "Supporto alla gestione del laboratorio informatico e degli apparati.",
    activities: "Configurazione postazioni, assistenza utenti e inventario hardware.",
    requirements: "Interesse per hardware e reti.",
    startDate: daysFromNow(5),
    endDate: daysFromNow(45),
    availableSpots: 4,
    target: "high_school",
    workMode: "onsite",
    sector: "Informatica",
    keywords: ["hardware", "reti", "assistenza"],
  });

  const internshipFour = await Internship.create({
    companyId: company._id,
    title: "Stage Marketing Digitale",
    description: "Supporto alla comunicazione digitale e ai contenuti social.",
    activities: "Pianificazione contenuti, analisi campagne e reportistica.",
    requirements: "Buone capacità comunicative.",
    startDate: daysFromNow(-20),
    endDate: daysFromNow(70),
    availableSpots: 2,
    target: "both",
    workMode: "hybrid",
    sector: "Marketing",
    keywords: ["social", "marketing", "contenuti"],
  });

  const internshipFive = await Internship.create({
    companyId: company._id,
    title: "Backend Developer Junior",
    description: "Sviluppo di API e servizi backend per la piattaforma aziendale.",
    activities: "Implementazione endpoint, test automatici e documentazione.",
    requirements: "Conoscenze base di Node.js e database.",
    startDate: daysFromNow(-130),
    endDate: daysFromNow(-10),
    availableSpots: 1,
    target: "university",
    workMode: "onsite",
    sector: "Informatica",
    keywords: ["node", "api", "backend"],
  });

  const student = await Student.create({
    email: DEMO_STUDENT_EMAIL,
    name: "Mario",
    surname: "Rossi",
    birthDate: new Date("2005-04-12"),
    degreeCourse: "Informatica e Telecomunicazioni",
    targetLevel: "diploma",
    schoolId: school._id,
    favoriteInternships: [internshipOne._id, internshipTwo._id],
    role: "student",
    description: "Studente appassionato di sviluppo web e analisi dati.",
  });

  await Application.create([
    {
      studentId: student._id,
      internshipId: internshipOne._id,
      schoolId: school._id,
      status: "pending",
      statusHistory: [
        { status: "pending", changedAt: daysFromNow(-7), changedBy: student._id, role: "student" },
      ],
    },
    {
      studentId: student._id,
      internshipId: internshipTwo._id,
      schoolId: school._id,
      status: "awaiting_school",
      statusHistory: [
        { status: "pending", changedAt: daysFromNow(-12), changedBy: student._id, role: "student" },
        { status: "awaiting_school", changedAt: daysFromNow(-10), changedBy: company._id, role: "company" },
      ],
    },
    {
      studentId: student._id,
      internshipId: internshipThree._id,
      schoolId: school._id,
      status: "rejected",
      rejectionReason: "Preferiti candidati con esperienza pregressa in laboratorio.",
      statusHistory: [
        { status: "pending", changedAt: daysFromNow(-9), changedBy: student._id, role: "student" },
        { status: "rejected", changedAt: daysFromNow(-8), changedBy: company._id, role: "company" },
      ],
    },
    {
      studentId: student._id,
      internshipId: internshipFour._id,
      schoolId: school._id,
      status: "active",
      statusHistory: [
        { status: "pending", changedAt: daysFromNow(-30), changedBy: student._id, role: "student" },
        { status: "awaiting_school", changedAt: daysFromNow(-28), changedBy: company._id, role: "company" },
        { status: "active", changedAt: daysFromNow(-25), changedBy: school._id, role: "school" },
      ],
    },
    {
      studentId: student._id,
      internshipId: internshipFive._id,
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
      feedback: "Studente puntuale e propositivo: ha contribuito allo sviluppo delle API con autonomia crescente.",
      certificateUnlocked: true,
      completedAt: daysFromNow(-10),
      statusHistory: [
        { status: "pending", changedAt: daysFromNow(-125), changedBy: student._id, role: "student" },
        { status: "awaiting_school", changedAt: daysFromNow(-122), changedBy: company._id, role: "company" },
        { status: "active", changedAt: daysFromNow(-120), changedBy: school._id, role: "school" },
        { status: "completed", changedAt: daysFromNow(-10), changedBy: company._id, role: "company" },
      ],
    },
  ]);

  const requestFormData = Buffer.from("Modulo dimostrativo di richiesta attivazione tirocinio");
  const agreementData = Buffer.from("Convenzione PCTO dimostrativa");

  await SchoolDocument.create([
    {
      schoolId: school._id,
      title: "Modulo richiesta attivazione tirocinio",
      description: "Modulo da compilare e consegnare alla segreteria prima dell'avvio.",
      fileName: "modulo-richiesta-tirocinio.pdf",
      mimeType: "application/pdf",
      fileSize: requestFormData.length,
      fileData: requestFormData,
      active: true,
    },
    {
      schoolId: school._id,
      title: "Convenzione PCTO",
      description: "Schema di convenzione tra scuola, studente e azienda ospitante.",
      fileName: "convenzione-pcto.pdf",
      mimeType: "application/pdf",
      fileSize: agreementData.length,
      fileData: agreementData,
      active: true,
    },
  ]);
}

// Connessione al database: usa DB_URL se configurato, altrimenti avvia MongoDB in memoria
// con dati dimostrativi per poter provare l'applicazione subito in locale.
export async function connectDatabase() {
  if (process.env.DB_URL) {
    await mongoose.connect(process.env.DB_URL);
    console.log("Connesso a MongoDB");
    return;
  }

  console.warn("DB_URL non definito: avvio MongoDB in memoria per lo sviluppo.");
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  console.log("[dev] MongoDB in memoria avviato.");
  await seedDemoData();
  console.log(`[dev] Studente demo: ${DEMO_STUDENT_EMAIL}`);
  console.log(
    `[dev] Login locale: POST /api/v1/auth/google-login con body { "credential": "mock-google-token:${DEMO_STUDENT_EMAIL}:Mario:Rossi" }`
  );
}
