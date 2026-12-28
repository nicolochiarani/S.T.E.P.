import mongoose from "mongoose";
import path from "path";
import { Internship } from "../models/internship.js";
import { Student } from "../models/student.js";
import { Application } from "../models/application.js";
import { sendInternshipUpdatedEmail, sendInternshipArchivedEmail } from "../utils/mailer.js";
import { rankInternshipsForStudent } from "../utils/aiMatcher.js";

export async function createInternship(req, res) {
  try {
    const {
      title,
      description,
      activities,
      requirements,
      startDate,
      endDate,
      availableSpots,
      target,
      workMode,
      sector,
      location,
      keywords,
    } = req.body;

    // 1. Validazione campi obbligatori
    if (
      !title ||
      !description ||
      !activities ||
      !requirements ||
      !startDate ||
      !endDate ||
      !availableSpots ||
      !target ||
      !workMode ||
      !sector
    ) {
      return res.status(400).json({ error: "Campi obbligatori mancanti" });
    }

    // 2. Validazione coerenza date
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: "Formato data non valido" });
    }

    if (end < start) {
      return res.status(400).json({
        error: "La data di fine tirocinio non può essere antecedente alla data di inizio",
      });
    }

    // 3. Validazione posti disponibili
    const spots = parseInt(availableSpots, 10);
    if (isNaN(spots) || spots < 1) {
      return res.status(400).json({
        error: "Il numero di posti disponibili deve essere un intero maggiore o uguale a 1",
      });
    }

    // 4. Validazione target e workMode
    const allowedTargets = ["high_school", "university", "both"];
    if (!allowedTargets.includes(target)) {
      return res.status(400).json({
        error: "Target formativo non valido. Valori ammessi: high_school, university, both",
      });
    }

    const allowedWorkModes = ["onsite", "remote", "hybrid"];
    if (!allowedWorkModes.includes(workMode)) {
      return res.status(400).json({
        error: "Modalità di lavoro non valida. Valori ammessi: onsite, remote, hybrid",
      });
    }

    // 5. Normalizzazione delle keywords (lowercase, senza duplicati, array pulito)
    let parsedKeywords = [];
    if (keywords) {
      if (Array.isArray(keywords)) {
        parsedKeywords = keywords;
      } else if (typeof keywords === "string") {
        try {
          const parsed = JSON.parse(keywords);
          if (Array.isArray(parsed)) {
            parsedKeywords = parsed;
          } else {
            parsedKeywords = [keywords];
          }
        } catch {
          // Non è JSON, splittiamo per virgola
          parsedKeywords = keywords.split(",").map((k) => k.trim());
        }
      }
    }

    const normalizedKeywords = [
      ...new Set(
        parsedKeywords
          .map((k) => k.trim().toLowerCase())
          .filter((k) => k.length > 0)
      ),
    ];

    // 6. Gestione file binari da multer (coverImage e attachments)
    let coverImage = undefined;
    if (req.files && req.files.coverImage && req.files.coverImage.length > 0) {
      const file = req.files.coverImage[0];
      coverImage = {
        filename: file.originalname,
        contentType: file.mimetype,
        size: file.size,
        data: file.buffer,
      };
    }

    let attachments = [];
    if (req.files && req.files.attachments && req.files.attachments.length > 0) {
      attachments = req.files.attachments.map((file) => ({
        filename: file.originalname,
        contentType: file.mimetype,
        size: file.size,
        data: file.buffer,
      }));
    }

    // 7. Salvataggio su DB
    const internship = new Internship({
      companyId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      activities: activities.trim(),
      requirements: requirements.trim(),
      startDate: start,
      endDate: end,
      availableSpots: spots,
      totalSpots: spots,
      target,
      workMode,
      sector: sector.trim(),
      location: location !== undefined && location !== null ? location.trim() : "",
      keywords: normalizedKeywords,
      coverImage,
      attachments,
      status: "active",
    });

    await internship.save();

    // 8. Risposta senza esporre i dati binari grezzi (conforme a InternshipResponse)
    const responseInternship = {
      id: internship._id.toString(),
      companyId: internship.companyId.toString(),
      title: internship.title,
      description: internship.description,
      activities: internship.activities,
      requirements: internship.requirements,
      startDate: internship.startDate.toISOString().split("T")[0],
      endDate: internship.endDate.toISOString().split("T")[0],
      availableSpots: internship.availableSpots,
      target: internship.target,
      workMode: internship.workMode,
      sector: internship.sector,
    location: internship.location || "",
      keywords: internship.keywords,
      coverImage: internship.coverImage
        ? {
            filename: internship.coverImage.filename,
            contentType: internship.coverImage.contentType,
            size: internship.coverImage.size,
          }
        : undefined,
      attachments: internship.attachments.map((att) => ({
        filename: att.filename,
        contentType: att.contentType,
        size: att.size,
      })),
      status: internship.status,
      createdAt: internship.createdAt,
      updatedAt: internship.updatedAt,
    };

    return res.status(201).json({
      message: "Offerta di tirocinio creata e pubblicata con successo",
      internship: responseInternship,
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Errore durante la creazione dell'offerta di tirocinio",
    });
  }
}

function mapInternshipToResponse(internship) {
  return {
    id: internship._id.toString(),
    companyId: internship.companyId.toString(),
    title: internship.title,
    description: internship.description,
    activities: internship.activities,
    requirements: internship.requirements,
    startDate: internship.startDate.toISOString().split("T")[0],
    endDate: internship.endDate.toISOString().split("T")[0],
    availableSpots: internship.availableSpots,
    target: internship.target,
    workMode: internship.workMode,
    sector: internship.sector,
    location: internship.location || "",
    keywords: internship.keywords,
    coverImage: internship.coverImage
      ? {
          filename: internship.coverImage.filename,
          contentType: internship.coverImage.contentType,
          size: internship.coverImage.size,
        }
      : undefined,
    attachments: internship.attachments.map((att) => ({
      filename: att.filename,
      contentType: att.contentType,
      size: att.size,
    })),
    status: internship.status,
    archivedAt: internship.archivedAt ? internship.archivedAt.toISOString() : undefined,
    createdAt: internship.createdAt,
    updatedAt: internship.updatedAt,
  };
}

async function notifyStudents(internshipId, internshipTitle, actionType) {
  try {
    const favoriteStudents = await Student.find({ favoriteInternships: internshipId });
    const favoriteEmails = favoriteStudents.map((s) => s.email);

    const applications = await Application.find({ internshipId });
    const applicantEmails = [];
    if (applications.length > 0) {
      const studentIds = applications.map((app) => app.studentId);
      const candidates = await Student.find({ _id: { $in: studentIds } });
      applicantEmails.push(...candidates.map((c) => c.email));
    }

    const allEmails = [...new Set([...favoriteEmails, ...applicantEmails])].filter(Boolean);

    const emailPromises = allEmails.map((email) => {
      if (actionType === "updated") {
        return sendInternshipUpdatedEmail(email, internshipTitle);
      } else if (actionType === "archived") {
        return sendInternshipArchivedEmail(email, internshipTitle);
      }
    });

    await Promise.allSettled(emailPromises);
  } catch (error) {
    console.error("Errore durante l'invio delle notifiche email agli studenti:", error);
  }
}

export async function getCompanyInternships(req, res) {
  try {
    const { status } = req.query;
    const query = { companyId: req.user.id };

    if (status) {
      if (status !== "active" && status !== "archived") {
        return res.status(400).json({
          error: "Filtro di stato non valido. Valori ammessi: active, archived",
        });
      }
      query.status = status;
    }

    const internships = await Internship.find(query).sort({ createdAt: -1 });
    const responseList = internships.map(mapInternshipToResponse);

    return res.status(200).json(responseList);
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Errore durante il recupero delle offerte di tirocinio",
    });
  }
}

export async function updateInternship(req, res) {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      activities,
      requirements,
      startDate,
      endDate,
      availableSpots,
      target,
      workMode,
      sector,
      location,
      keywords,
      removeCoverImage,
      keepAttachments,
    } = req.body;

    const internship = await Internship.findById(id);
    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    if (internship.companyId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Non sei autorizzato a modificare questa offerta" });
    }

    if (internship.status === "archived") {
      return res.status(400).json({ error: "Impossibile modificare un'offerta già archiviata" });
    }

    if (
      !title ||
      !description ||
      !activities ||
      !requirements ||
      !startDate ||
      !endDate ||
      !availableSpots ||
      !target ||
      !workMode ||
      !sector
    ) {
      return res.status(400).json({ error: "Campi obbligatori mancanti" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: "Formato data non valido" });
    }

    if (end < start) {
      return res.status(400).json({
        error: "La data di fine tirocinio non può essere antecedente alla data di inizio",
      });
    }

    const spots = parseInt(availableSpots, 10);
    if (isNaN(spots) || spots < 1) {
      return res.status(400).json({
        error: "Il numero di posti disponibili deve essere un intero maggiore o uguale a 1",
      });
    }

    const allowedTargets = ["high_school", "university", "both"];
    if (!allowedTargets.includes(target)) {
      return res.status(400).json({
        error: "Target formativo non valido. Valori ammessi: high_school, university, both",
      });
    }

    const allowedWorkModes = ["onsite", "remote", "hybrid"];
    if (!allowedWorkModes.includes(workMode)) {
      return res.status(400).json({
        error: "Modalità di lavoro non valida. Valori ammessi: onsite, remote, hybrid",
      });
    }

    let parsedKeywords = [];
    if (keywords) {
      if (Array.isArray(keywords)) {
        parsedKeywords = keywords;
      } else if (typeof keywords === "string") {
        try {
          const parsed = JSON.parse(keywords);
          if (Array.isArray(parsed)) {
            parsedKeywords = parsed;
          } else {
            parsedKeywords = [keywords];
          }
        } catch {
          parsedKeywords = keywords.split(",").map((k) => k.trim());
        }
      }
    }

    const normalizedKeywords = [
      ...new Set(
        parsedKeywords
          .map((k) => k.trim().toLowerCase())
          .filter((k) => k.length > 0)
      ),
    ];

    if (removeCoverImage === "true" || removeCoverImage === true) {
      internship.coverImage = undefined;
    }
    if (req.files && req.files.coverImage && req.files.coverImage.length > 0) {
      const file = req.files.coverImage[0];
      internship.coverImage = {
        filename: file.originalname,
        contentType: file.mimetype,
        size: file.size,
        data: file.buffer,
      };
    }

    let keptAttachments = [];
    if (keepAttachments !== undefined) {
      let parsedKeepAttachments = [];
      if (Array.isArray(keepAttachments)) {
        parsedKeepAttachments = keepAttachments;
      } else if (typeof keepAttachments === "string") {
        try {
          const parsed = JSON.parse(keepAttachments);
          if (Array.isArray(parsed)) {
            parsedKeepAttachments = parsed;
          } else {
            parsedKeepAttachments = [keepAttachments];
          }
        } catch {
          parsedKeepAttachments = keepAttachments.split(",").map((k) => k.trim());
        }
      }
      keptAttachments = internship.attachments.filter((att) =>
        parsedKeepAttachments.includes(att.filename) || parsedKeepAttachments.includes(att._id.toString())
      );
    } else {
      keptAttachments = internship.attachments;
    }

    let newAttachments = [];
    if (req.files && req.files.attachments && req.files.attachments.length > 0) {
      newAttachments = req.files.attachments.map((file) => ({
        filename: file.originalname,
        contentType: file.mimetype,
        size: file.size,
        data: file.buffer,
      }));
    }

    const totalAttachments = keptAttachments.length + newAttachments.length;
    if (totalAttachments > 3) {
      return res.status(400).json({
        error: "Il numero massimo di allegati consentiti è 3",
      });
    }

    internship.attachments = [...keptAttachments, ...newAttachments];

    internship.title = title.trim();
    internship.description = description.trim();
    internship.activities = activities.trim();
    internship.requirements = requirements.trim();
    internship.startDate = start;
    internship.endDate = end;
    internship.availableSpots = spots;
    internship.target = target;
    internship.workMode = workMode;
    internship.sector = sector.trim();
    internship.location = location !== undefined && location !== null ? location.trim() : "";
    internship.keywords = normalizedKeywords;

    await internship.save();

    await notifyStudents(internship._id, internship.title, "updated");

    return res.status(200).json({
      message: "Offerta di tirocinio aggiornata con successo",
      internship: mapInternshipToResponse(internship),
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Errore durante l'aggiornamento dell'offerta di tirocinio",
    });
  }
}

export async function archiveInternship(req, res) {
  try {
    const { id } = req.params;

    const internship = await Internship.findById(id);
    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    if (internship.companyId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Non sei autorizzato ad archiviare questa offerta" });
    }

    if (internship.status === "archived") {
      return res.status(400).json({ error: "L'offerta è già stata archiviata" });
    }

    internship.status = "archived";
    internship.archivedAt = new Date();

    await internship.save();

    await Application.updateMany(
      { internshipId: internship._id, status: { $in: ["pending", "accepted"] } },
      { status: "cancelled" }
    );

    await notifyStudents(internship._id, internship.title, "archived");

    return res.status(200).json({
      message: "Offerta di tirocinio archiviata con successo",
      internship: mapInternshipToResponse(internship),
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Errore durante l'archiviazione dell'offerta di tirocinio",
    });
  }
}

export async function searchInternships(req, res) {
  try {
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Profilo studente non trovato" });
    }

    const {
      q,
      targetLevel,
      sector,
      workMode,
      location,
      startDate,
      endDate,
      onlyAvailable,
    } = req.query;

    // 1. Validazione coerenza date
    let start, end;
    if (startDate) {
      start = new Date(startDate);
      if (isNaN(start.getTime())) {
        return res.status(400).json({ error: "Data di inizio non valida" });
      }
    }
    if (endDate) {
      end = new Date(endDate);
      if (isNaN(end.getTime())) {
        return res.status(400).json({ error: "Data di fine non valida" });
      }
    }
    if (start && end && start > end) {
      return res.status(400).json({
        error: "La data di inizio non può essere successiva alla data di fine",
      });
    }

    // 2. Costruzione della query di filtro in AND su Internship active
    const query = { status: "active" };

    if (targetLevel) {
      const allowedTargetLevels = ["diploma", "triennale", "magistrale", "ciclo_unico", "altro"];
      if (!allowedTargetLevels.includes(targetLevel)) {
        return res.status(400).json({ error: "Livello target non valido" });
      }
      
      if (targetLevel === "diploma") {
        query.target = { $in: ["high_school", "both"] };
      } else if (["triennale", "magistrale", "ciclo_unico"].includes(targetLevel)) {
        query.target = { $in: ["university", "both"] };
      }
    }

    if (sector) {
      query.sector = { $regex: new RegExp(sector, "i") };
    }

    if (workMode) {
      const allowedWorkModes = ["onsite", "remote", "hybrid"];
      if (!allowedWorkModes.includes(workMode)) {
        return res.status(400).json({ error: "Modalità di lavoro non valida" });
      }
      query.workMode = workMode;
    }

    if (location) {
      query.location = { $regex: new RegExp(location, "i") };
    }

    if (onlyAvailable === "true" || onlyAvailable === true) {
      query.availableSpots = { $gt: 0 };
    }

    if (start) {
      query.startDate = { $gte: start };
    }
    if (end) {
      query.endDate = { $lte: end };
    }

    // 3. Eseguiamo la query su DB popolando l'azienda (Company)
    const internships = await Internship.find(query).populate("companyId");

    // 4. Determina se c'è una ricerca esplicita o consiglia con IA
    const hasExplicitSearch = !!(
      (q && q.trim().length > 0) ||
      targetLevel ||
      sector ||
      workMode ||
      location ||
      startDate ||
      endDate ||
      (onlyAvailable === "true" || onlyAvailable === true)
    );

    // 5. Applichiamo il servizio di ordinamento intelligente / IA
    const rankedInternships = await rankInternshipsForStudent(
      student,
      internships,
      q || "",
      hasExplicitSearch
    );

    // 6. Mappiamo le offerte sul formato di risposta sintetico richiesto
    const mappedInternships = rankedInternships.map(internship => {
      let mappedTargetLevel = "diploma";
      if (internship.target === "university") {
        mappedTargetLevel = student.targetLevel && student.targetLevel !== "diploma" ? student.targetLevel : "triennale";
      } else if (internship.target === "both") {
        mappedTargetLevel = student.targetLevel || "diploma";
      }

      return {
        id: internship._id.toString(),
        title: internship.title,
        companyName: internship.companyId ? internship.companyId.name : "TechNova Srl",
        description: internship.description,
        targetLevel: mappedTargetLevel,
        sector: internship.sector,
        workMode: internship.workMode,
        location: internship.location || (internship.companyId ? internship.companyId.location : null) || "Non specificato",
        startDate: internship.startDate.toISOString().split("T")[0],
        endDate: internship.endDate.toISOString().split("T")[0],
        availableSpots: internship.availableSpots,
        totalSpots: internship.totalSpots ?? internship.availableSpots,
        keywords: internship.keywords || [],
      };
    });

    return res.status(200).json({
      isAiRecommended: !hasExplicitSearch,
      internships: mappedInternships,
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Errore durante la ricerca delle offerte di tirocinio",
    });
  }
}

export async function getInternshipDetailForStudent(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Identificativo offerta non valido" });
    }

    const [internship, student] = await Promise.all([
      Internship.findById(id).populate("companyId"),
      Student.findById(req.user.id),
    ]);

    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    if (!student) {
      return res.status(404).json({ error: "Profilo studente non trovato" });
    }

    const [interestedCount, applicationsCount, countFavorite, countApp] = await Promise.all([
      Student.countDocuments({ favoriteInternships: id }),
      Application.countDocuments({ internshipId: id, status: { $ne: "cancelled" } }),
      Student.countDocuments({ _id: student._id, favoriteInternships: id }),
      Application.countDocuments({ studentId: student._id, internshipId: id, status: { $ne: "cancelled" } }),
    ]);

    let mappedTargetLevel = "diploma";
    if (internship.target === "university") {
      mappedTargetLevel = student.targetLevel && student.targetLevel !== "diploma" ? student.targetLevel : "triennale";
    } else if (internship.target === "both") {
      mappedTargetLevel = student.targetLevel || "diploma";
    }

    return res.status(200).json({
      id: internship._id.toString(),
      title: internship.title,
      companyName: internship.companyId ? internship.companyId.name : "TechNova Srl",
      description: internship.description,
      activities: internship.activities,
      requirements: internship.requirements,
      targetLevel: mappedTargetLevel,
      sector: internship.sector,
      workMode: internship.workMode,
      location: internship.location || (internship.companyId ? internship.companyId.location : null) || "Non specificato",
      startDate: internship.startDate.toISOString().split("T")[0],
      endDate: internship.endDate.toISOString().split("T")[0],
      availableSpots: internship.availableSpots,
      totalSpots: internship.totalSpots || (internship.availableSpots + 1),
      keywords: internship.keywords || [],
      status: internship.status,
      interestedCount,
      applicationsCount,
      isFavorite: countFavorite > 0,
      hasApplied: countApp > 0,
    });
  } catch (error) {
    console.error("Errore in getInternshipDetailForStudent:", error);
    return res.status(500).json({
      error: error.message || "Errore durante il recupero dei dettagli dell'offerta",
    });
  }
}

function sanitizeFileName(filename) {
  if (!filename) return "file";
  const base = path.basename(filename);
  return base.replace(/["\r\n/\\]/g, "").trim();
}

// US-17 – Candidatura rapida (POST /api/v1/internships/:id/apply)
export async function applyForInternship(req, res) {
  try {
    const { id } = req.params;

    // 1. Validazione ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Identificativo offerta non valido" });
    }

    // 2. Lookup dell'offerta di tirocinio
    const internship = await Internship.findById(id);
    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    // 3. Verifica offerta archiviata / non attiva
    if (internship.status === "archived" || internship.status !== "active") {
      return res.status(400).json({ error: "Impossibile candidarsi a un'offerta di tirocinio archiviata" });
    }

    // 4. Verifica posti disponibili (stessa logica US-09)
    if (internship.availableSpots === 0) {
      return res.status(400).json({ error: "Posti disponibili esauriti per questa offerta" });
    }

    // 5. Verifica studente autenticato
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Profilo studente non trovato" });
    }

    // 6. Prevenzione candidature duplicate (UC-07 Eccezione 1, AC-US17-05)
    const existingApp = await Application.findOne({
      studentId: student._id,
      internshipId: internship._id,
      status: { $ne: "cancelled" },
    });

    if (existingApp) {
      return res.status(409).json({ error: "Hai già inviato una candidatura per questa offerta di tirocinio" });
    }

    // 7. Costruzione allegati compatibili con US-13 e US-16
    let cv = undefined;
    if (req.files && req.files.cv && req.files.cv.length > 0) {
      const f = req.files.cv[0];
      cv = {
        filename: sanitizeFileName(f.originalname),
        contentType: f.mimetype || "application/pdf",
        size: f.size,
        data: f.buffer,
      };
    }

    let coverLetter = undefined;
    if (req.files && req.files.coverLetter && req.files.coverLetter.length > 0) {
      const f = req.files.coverLetter[0];
      coverLetter = {
        filename: sanitizeFileName(f.originalname),
        contentType: f.mimetype || "application/pdf",
        size: f.size,
        data: f.buffer,
      };
    }

    const extraAttachments = [];
    if (req.files && req.files.extraAttachments && req.files.extraAttachments.length > 0) {
      for (const f of req.files.extraAttachments) {
        extraAttachments.push({
          filename: sanitizeFileName(f.originalname),
          contentType: f.mimetype || "application/octet-stream",
          size: f.size,
          data: f.buffer,
        });
      }
    }

    // 8. Inizializzazione statusHistory con prima entry conforme a RNF7
    const statusHistory = [
      {
        status: "pending",
        changedAt: new Date(),
        changedBy: student._id,
        role: "student",
      },
    ];

    // 9. Creazione Application
    const application = await Application.create({
      studentId: student._id,
      internshipId: internship._id,
      schoolId: student.schoolId || undefined,
      cv,
      coverLetter,
      extraAttachments,
      status: "pending",
      statusHistory,
    });

    // 10. Calcolo applicationsCount aggiornato (stessa query di US-09)
    const updatedApplicationsCount = await Application.countDocuments({
      internshipId: internship._id,
      status: { $ne: "cancelled" },
    });

    // 11. Risposta 201 Created senza restituire i buffer binari data
    return res.status(201).json({
      message: "Candidatura inviata con successo",
      id: application._id.toString(),
      studentId: student._id.toString(),
      internshipId: internship._id.toString(),
      schoolId: student.schoolId ? student.schoolId.toString() : undefined,
      status: application.status,
      hasApplied: true,
      applicationsCount: updatedApplicationsCount,
      cv: cv ? { filename: cv.filename, contentType: cv.contentType, size: cv.size } : null,
      coverLetter: coverLetter ? { filename: coverLetter.filename, contentType: coverLetter.contentType, size: coverLetter.size } : null,
      extraAttachments: extraAttachments.map((att, i) => ({
        index: i,
        filename: att.filename,
        contentType: att.contentType,
        size: att.size,
      })),
      createdAt: application.createdAt,
    });
  } catch (error) {
    console.error("Errore in applyForInternship:", error);
    return res.status(500).json({
      error: error.message || "Errore durante l'invio della candidatura",
    });
  }
}
