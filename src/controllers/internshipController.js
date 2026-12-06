import { Internship } from "../models/internship.js";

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
