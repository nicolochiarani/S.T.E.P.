import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import schoolDocumentRoutes from "./routes/schoolDocumentRoutes.js";
import schoolInternshipRequestRoutes from "./routes/schoolInternshipRequestRoutes.js";
import schoolRoutes from "./routes/schoolRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import studentAreaRoutes from "./routes/studentAreaRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import internshipRoutes from "./routes/internshipRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;
const dbUrl = process.env.DB_URL;

app.use(cors());
app.use(express.json());

// Servire i file statici del frontend buildato se presenti
app.use(express.static(path.join(__dirname, "../frontend/dist")));

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

// Monta le routes per la gestione modulistica scuola su /api/v1/schools/me/documents (US-15)
app.use("/api/v1/schools/me/documents", schoolDocumentRoutes);

// Monta le routes per le richieste di tirocinio scuola su /api/v1/schools/me/internship-requests (US-16)
app.use("/api/v1/schools/me/internship-requests", schoolInternshipRequestRoutes);

// Monta le routes per la scuola su /api/v1/schools
app.use("/api/v1/schools", schoolRoutes);

// Monta le routes per le aziende/enti su /api/v1/companies
app.use("/api/v1/companies", companyRoutes);

// Monta le routes dell'area personale studente su /api/v1/students/me (US-06)
app.use("/api/v1/students/me", studentAreaRoutes);

// Monta le routes per gli studenti su /api/v1/students
app.use("/api/v1/students", studentRoutes);

// Monta le routes per l'autenticazione su /api/v1/auth
app.use("/api/v1/auth", authRoutes);

// Monta le routes per la gestione profilo utente su /api/v1/users
app.use("/api/v1/users", userRoutes);

// Monta le routes per le offerte di tirocinio su /api/v1/internships (US-11)
app.use("/api/v1/internships", internshipRoutes);

// Monta le routes per la gestione delle candidature su /api/v1/applications (US-13)
app.use("/api/v1/applications", applicationRoutes);

// Fallback SPA per il frontend
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

async function start() {
  try {
    if (dbUrl) {
      await mongoose.connect(dbUrl);
      console.log("Connesso a MongoDB");
    } else {
      console.warn("DB_URL non definito nelle variabili d'ambiente.");
    }

    app.listen(port, "0.0.0.0", () => {
      console.log(`Server S.T.E.P. in ascolto sulla porta ${port}`);
    });
  } catch (error) {
    console.error("Errore durante l'avvio del server:", error);
    process.exit(1);
  }
}

export { app, start };

if (process.env.NODE_ENV !== "test") {
  start();
}
