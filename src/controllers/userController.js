import { Student } from "../models/student.js";
import { Company } from "../models/company.js";
import { School } from "../models/school.js";
import { hashPassword } from "../utils/crypto.js";

// Helper validazione email
function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

// Helper per ottenere il modello Mongoose in base al ruolo
function getModelByRole(role) {
  if (role === "student") return Student;
  if (role === "company") return Company;
  if (role === "school") return School;
  return null;
}

// Helper per pulire l'oggetto utente da passwordHash e campi interni Mongoose
function sanitizeUser(userDoc) {
  const obj = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete obj.passwordHash;
  delete obj.__v;
  delete obj.createdAt;
  delete obj.updatedAt;
  if (obj._id) {
    obj.id = obj._id.toString();
  }
  if (obj.schoolId && typeof obj.schoolId === "object" && obj.schoolId.toString) {
    obj.schoolId = obj.schoolId.toString();
  }
  return obj;
}

// 1. GET /api/v1/users/me
export async function getMe(req, res) {
  try {
    const { role, id } = req.user;
    const Model = getModelByRole(role);
    if (!Model) {
      return res.status(401).json({ error: "Ruolo utente non valido o non autorizzato" });
    }

    const user = await Model.findById(id);
    if (!user) {
      return res.status(404).json({ error: "Utente non trovato" });
    }

    return res.status(200).json({
      message: "Profilo recuperato con successo",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Errore durante GET /users/me:", error);
    return res.status(500).json({ error: error.message || "Errore interno del server" });
  }
}

// 2. PATCH /api/v1/users/me
export async function updateMe(req, res) {
  try {
    const { role, id } = req.user;
    const Model = getModelByRole(role);
    if (!Model) {
      return res.status(401).json({ error: "Ruolo utente non valido o non autorizzato" });
    }

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
      return res.status(400).json({ error: "Corpo della richiesta mancante o non valido" });
    }

    // Definizione campi consentiti per ruolo
    let allowedKeys = ["profilePicture", "description"];
    if (role === "company" || role === "school") {
      allowedKeys = ["profilePicture", "description", "email", "password"];
    }

    // Verifica presenza di chiavi non consentite / protette / immutabili (AC-US05-02)
    const keys = Object.keys(body);
    for (const key of keys) {
      if (!allowedKeys.includes(key)) {
        return res.status(400).json({
          error: `Modifica non consentita per il campo protetto o non valido: '${key}'`,
        });
      }
    }

    const user = await Model.findById(id);
    if (!user) {
      return res.status(404).json({ error: "Utente non trovato" });
    }

    // Validazione e aggiornamento profilePicture
    if (body.profilePicture !== undefined) {
      if (typeof body.profilePicture !== "string") {
        return res.status(400).json({ error: "Formato immagine del profilo non valido" });
      }
      user.profilePicture = body.profilePicture.trim();
    }

    // Validazione e aggiornamento description
    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return res.status(400).json({ error: "Formato descrizione non valido" });
      }
      user.description = body.description.trim();
    }

    // Validazione e aggiornamento email (consentito solo per Company e School)
    if (body.email !== undefined) {
      if (role === "student") {
        return res.status(400).json({ error: "Impossibile modificare l'email istituzionale Google dello studente" });
      }
      if (!isValidEmail(body.email)) {
        return res.status(400).json({ error: "Formato email non valido" });
      }

      const newEmail = body.email.trim().toLowerCase();
      if (newEmail !== user.email) {
        // Controllo unicità email trasversale a tutte le collezioni
        const existingStudent = await Student.findOne({ email: newEmail });
        const existingCompany = await Company.findOne({ email: newEmail });
        const existingSchool = await School.findOne({ email: newEmail });

        if (existingStudent || existingCompany || existingSchool) {
          return res.status(409).json({ error: "L'indirizzo email è già associato a un altro account" });
        }
        user.email = newEmail;
      }
    }

    // Validazione e aggiornamento password (consentito solo per Company e School)
    if (body.password !== undefined) {
      if (role === "student") {
        return res.status(400).json({ error: "Impossibile modificare la password per utenti studenti autenticati tramite Google SSO" });
      }
      if (typeof body.password !== "string" || body.password.length < 6) {
      return res.status(400).json({ error: "La password deve contenere almeno 6 caratteri" });
      }
      user.passwordHash = await hashPassword(body.password);
    }

    await user.save();

    return res.status(200).json({
      message: "Profilo aggiornato con successo",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Errore durante PATCH /users/me:", error);
    return res.status(500).json({ error: error.message || "Errore interno del server" });
  }
}

// 3. DELETE /api/v1/users/me
export async function deleteMe(req, res) {
  try {
    const { role, id } = req.user;
    const Model = getModelByRole(role);
    if (!Model) {
      return res.status(401).json({ error: "Ruolo utente non valido o non autorizzato" });
    }

    const deletedUser = await Model.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ error: "Utente non trovato" });
    }

    return res.status(200).json({
      message: "Account eliminato definitivamente con successo",
    });
  } catch (error) {
    console.error("Errore durante DELETE /users/me:", error);
    return res.status(500).json({ error: error.message || "Errore interno del server" });
  }
}
