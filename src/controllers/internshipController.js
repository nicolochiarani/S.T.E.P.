import { Internship } from "../models/internship.js";
import { Student } from "../models/student.js";
import { Application } from "../models/application.js";
import { sendInternshipUpdatedEmail, sendInternshipArchivedEmail } from "../utils/mailer.js";
import { AISearchService } from "../utils/aiMatcher.js";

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
      target,
      workMode,
      sector: sector.trim(),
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
    // 1. Verifica ruolo e recupero studente
    if (req.user.role !== "student") {
      return res.status(403).json({ error: "Ruolo non idoneo o diverso da Student" });
    }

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

    // 2. Costruzione della query di filtraggio base (status "active")
    const query = { status: "active" };

    // Verifica se c'è una ricerca esplicita
    const hasExplicitSearch = !!(
      q ||
      targetLevel ||
      sector ||
      workMode ||
      location ||
      startDate ||
      endDate ||
      (onlyAvailable === "true" || onlyAvailable === true)
    );

    // Filtro per targetLevel (livello formativo target)
    if (targetLevel) {
      const tlNormalized = targetLevel.trim().toLowerCase();
      // Mappatura intelligente del target Level
      if (
        tlNormalized.includes("scuola") ||
        tlNormalized.includes("superiore") ||
        tlNormalized.includes("diploma") ||
        tlNormalized.includes("high_school")
      ) {
        query.target = { $in: ["high_school", "both"] };
      } else if (
        tlNormalized.includes("universit") ||
        tlNormalized.includes("laurea") ||
        tlNormalized.includes("triennale") ||
        tlNormalized.includes("magistrale") ||
        tlNormalized.includes("university")
      ) {
        query.target = { $in: ["university", "both"] };
      } else {
        // Cerca per corrispondenza diretta nel campo targetLevel se inserito esplicitamente
        query.$or = [
          { targetLevel: { $regex: new RegExp(targetLevel, "i") } },
          { target: "both" }
        ];
      }
    }

    // Filtro per settore (sector)
    if (sector) {
      query.sector = { $regex: new RegExp(sector.trim(), "i") };
    }

    // Filtro per modalità di lavoro (workMode)
    if (workMode) {
      let mappedWorkMode = workMode.trim().toLowerCase();
      if (mappedWorkMode === "in presenza") mappedWorkMode = "onsite";
      else if (mappedWorkMode === "remoto") mappedWorkMode = "remote";
      else if (mappedWorkMode === "misto") mappedWorkMode = "hybrid";

      query.workMode = mappedWorkMode;
    }

    // Filtro per luogo/sede (location)
    if (location) {
      query.location = { $regex: new RegExp(location.trim(), "i") };
    }

    // Filtro per data inizio minima (startDate)
    if (startDate) {
      const start = new Date(startDate);
      if (isNaN(start.getTime())) {
        return res.status(400).json({ error: "Formato data inizio (startDate) non valido" });
      }
      query.startDate = { $gte: start };
    }

    // Filtro per data fine massima (endDate)
    if (endDate) {
      const end = new Date(endDate);
      if (isNaN(end.getTime())) {
        return res.status(400).json({ error: "Formato data fine (endDate) non valido" });
      }
      query.endDate = { $lte: end };
    }

    // Filtro solo offerte con posti disponibili (onlyAvailable)
    if (onlyAvailable === "true" || onlyAvailable === true) {
      query.availableSpots = { $gt: 0 };
    }

    // 3. Eseguiamo la query di filtraggio strutturato su MongoDB popolando l'azienda proprietaria
    const internships = await Internship.find(query).populate("companyId");

    // 4. Applichiamo il ranking tramite AISearchService
    let rankedInternships = await AISearchService.rankInternshipsForStudent(
      student,
      internships,
      q || "",
      hasExplicitSearch
    );

    // Se c'è una query testuale q non vuota, filtriamo via i tirocini che non contengono alcun match (textScore === 0)
    if (q && q.trim()) {
      rankedInternships = rankedInternships.filter(internship => internship.textScore > 0);
    }

    // 5. Mapping dei risultati secondo la specifica del modello InternshipSearchCardResponse
    const mappedInternships = rankedInternships.map((internship) => {
      let mappedTargetLevel = internship.targetLevel || "";
      if (!mappedTargetLevel) {
        if (internship.target === "high_school") mappedTargetLevel = "Scuola Superiore";
        else if (internship.target === "university") mappedTargetLevel = "Università";
        else mappedTargetLevel = "Scuola Superiore, Università";
      }

      let mappedWorkMode = internship.workMode;
      if (mappedWorkMode === "onsite") mappedWorkMode = "in presenza";
      else if (mappedWorkMode === "remote") mappedWorkMode = "remoto";
      else if (mappedWorkMode === "hybrid") mappedWorkMode = "misto";

      return {
        id: internship._id.toString(),
        title: internship.title,
        companyName: internship.companyId ? internship.companyId.name : "Azienda Ospitante",
        description: internship.description,
        targetLevel: mappedTargetLevel,
        sector: internship.sector,
        workMode: mappedWorkMode,
        location: internship.location || "Sede Aziendale",
        startDate: internship.startDate instanceof Date 
          ? internship.startDate.toISOString().split("T")[0] 
          : new Date(internship.startDate).toISOString().split("T")[0],
        endDate: internship.endDate instanceof Date 
          ? internship.endDate.toISOString().split("T")[0] 
          : new Date(internship.endDate).toISOString().split("T")[0],
        availableSpots: internship.availableSpots,
        totalSpots: internship.totalSpots || internship.availableSpots,
        keywords: internship.keywords || [],
      };
    });

    // 6. Risposta con flag isAiRecommended coerente (true se non ci sono ricerche esplicite)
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
