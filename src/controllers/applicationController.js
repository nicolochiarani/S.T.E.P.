import { Application } from "../models/application.js";
import { Internship } from "../models/internship.js";
import { Student } from "../models/student.js";
import { School } from "../models/school.js";
import {
  sendPreAcceptanceToStudentEmail,
  sendPreAcceptanceToSchoolEmail,
  sendApplicationRejectedEmail,
  sendInternshipCompletedEmail,
} from "../utils/mailer.js";

// Helper function to map an Application to ApplicationDetailResponse format
function mapApplicationToDetail(app, completedInternships = []) {
  const cvMeta = app.cv
    ? {
        filename: app.cv.filename,
        contentType: app.cv.contentType,
        size: app.cv.size,
      }
    : null;

  const coverLetterMeta = app.coverLetter
    ? {
        filename: app.coverLetter.filename,
        contentType: app.coverLetter.contentType,
        size: app.coverLetter.size,
      }
    : null;

  const extraAttachmentsMeta = (app.extraAttachments || []).map((att) => ({
    filename: att.filename,
    contentType: att.contentType,
    size: att.size,
  }));

  const statusHistory = (app.statusHistory || []).map((hist) => ({
    status: hist.status,
    changedAt: hist.changedAt,
    changedBy: hist.changedBy?.toString(),
    role: hist.role,
  }));

  return {
    id: app._id.toString(),
    studentId: app.studentId?._id?.toString() || app.studentId?.toString() || "",
    studentName: app.studentId?.name || "",
    studentSurname: app.studentId?.surname || "",
    schoolName: app.schoolId?.name || "",
    degreeCourse: app.studentId?.degreeCourse || "",
    internshipId: app.internshipId?._id?.toString() || app.internshipId?.toString() || "",
    internshipTitle: app.internshipId?.title || "",
    status: app.status,
    email: app.studentId?.email || "",
    targetLevel: app.studentId?.targetLevel || "",
    profilePicture: app.studentId?.profilePicture || "",
    description: app.studentId?.description || "",
    completedInternships,
    cv: cvMeta,
    coverLetter: coverLetterMeta,
    extraAttachments: extraAttachmentsMeta,
    rejectionReason: app.rejectionReason || undefined,
    evaluation: app.evaluation && app.evaluation.punctuality ? {
      punctuality: app.evaluation.punctuality,
      reliability: app.evaluation.reliability,
      technicalSkills: app.evaluation.technicalSkills,
      autonomy: app.evaluation.autonomy,
      teamwork: app.evaluation.teamwork,
      communication: app.evaluation.communication,
    } : undefined,
    feedback: app.feedback || undefined,
    certificateUnlocked: app.certificateUnlocked !== undefined ? app.certificateUnlocked : undefined,
    completedAt: app.completedAt || undefined,
    statusHistory,
    createdAt: app.createdAt,
    updatedAt: app.updatedAt,
  };
}

// 1. GET /api/v1/internships/:internshipId/applications
export async function getInternshipApplications(req, res) {
  try {
    const { internshipId } = req.params;

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    if (internship.companyId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        error: "Utente con ruolo diverso da Company o non proprietario dell'offerta",
      });
    }

    const applications = await Application.find({ internshipId })
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    const result = applications.map((app) => ({
      id: app._id.toString(),
      studentId: app.studentId?._id?.toString() || "",
      studentName: app.studentId?.name || "",
      studentSurname: app.studentId?.surname || "",
      schoolName: app.schoolId?.name || "",
      degreeCourse: app.studentId?.degreeCourse || "",
      internshipId: app.internshipId?._id?.toString() || "",
      internshipTitle: app.internshipId?.title || "",
      status: app.status,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    }));

    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore in getInternshipApplications:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 2. GET /api/v1/applications/awaiting-school
export async function getAwaitingSchoolApplications(req, res) {
  try {
    const companyInternships = await Internship.find({ companyId: req.user.id });
    const internshipIds = companyInternships.map((i) => i._id);

    const applications = await Application.find({
      internshipId: { $in: internshipIds },
      status: "awaiting_school",
    })
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    const result = applications.map((app) => ({
      id: app._id.toString(),
      studentId: app.studentId?._id?.toString() || "",
      studentName: app.studentId?.name || "",
      studentSurname: app.studentId?.surname || "",
      schoolName: app.schoolId?.name || "",
      degreeCourse: app.studentId?.degreeCourse || "",
      internshipId: app.internshipId?._id?.toString() || "",
      internshipTitle: app.internshipId?.title || "",
      status: app.status,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    }));

    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore in getAwaitingSchoolApplications:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 3. GET /api/v1/applications/:id
export async function getApplicationDetail(req, res) {
  try {
    const { id } = req.params;

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const internship = app.internshipId;
    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio collegata non trovata" });
    }

    if (internship.companyId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        error: "Utente con ruolo diverso da Company o non proprietario dell'offerta collegata",
      });
    }

    // Storico tirocini completati dello studente
    const completedApps = await Application.find({
      studentId: app.studentId?._id,
      status: "completed",
    }).populate({
      path: "internshipId",
      populate: { path: "companyId" },
    });

    const completedInternships = completedApps.map((cApp) => ({
      internshipTitle: cApp.internshipId?.title || "Tirocinio",
      companyName: cApp.internshipId?.companyId?.name || "Azienda",
      feedback: "Ottimo tirocinio completato con successo",
    }));

    const result = mapApplicationToDetail(app, completedInternships);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore in getApplicationDetail:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 4. GET /api/v1/applications/:id/documents/:docType
export async function getApplicationDocument(req, res) {
  try {
    const { id, docType } = req.params;

    const app = await Application.findById(id).populate("internshipId");
    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const internship = app.internshipId;
    if (!internship || internship.companyId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        error: "Utente con ruolo diverso da Company o non proprietario dell'offerta collegata",
      });
    }

    if (docType === "cv") {
      if (!app.cv || !app.cv.data) {
        return res.status(404).json({ error: "Documento non trovato" });
      }
      res.setHeader("Content-Type", app.cv.contentType || "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${app.cv.filename}"`);
      return res.send(app.cv.data);
    }

    if (docType === "coverLetter") {
      if (!app.coverLetter || !app.coverLetter.data) {
        return res.status(404).json({ error: "Documento non trovato" });
      }
      res.setHeader("Content-Type", app.coverLetter.contentType || "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${app.coverLetter.filename}"`);
      return res.send(app.coverLetter.data);
    }

    if (docType === "extraAttachments") {
      const index = parseInt(req.query.index, 10);
      if (
        isNaN(index) ||
        index < 0 ||
        !app.extraAttachments ||
        index >= app.extraAttachments.length
      ) {
        return res.status(404).json({ error: "Documento non trovato" });
      }
      const att = app.extraAttachments[index];
      res.setHeader("Content-Type", att.contentType || "application/octet-stream");
      res.setHeader("Content-Disposition", `attachment; filename="${att.filename}"`);
      return res.send(att.data);
    }

    return res.status(400).json({ error: "Tipo di documento non supportato" });
  } catch (error) {
    console.error("Errore in getApplicationDocument:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 5. PATCH /api/v1/applications/:id/pre-accept
export async function preAcceptApplication(req, res) {
  try {
    const { id } = req.params;

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const internship = app.internshipId;
    if (!internship || internship.companyId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        error: "Utente con ruolo diverso da Company o non proprietario dell'offerta collegata",
      });
    }

    if (app.status !== "pending") {
      return res.status(400).json({ error: "La candidatura deve essere in stato pending" });
    }

    if (internship.availableSpots < 1) {
      return res.status(400).json({ error: "Posti disponibili esauriti per questa offerta" });
    }

    // Decremento atomico dei posti
    const updatedInternship = await Internship.findOneAndUpdate(
      { _id: internship._id, availableSpots: { $gt: 0 } },
      { $inc: { availableSpots: -1 } },
      { new: true }
    );

    if (!updatedInternship) {
      return res.status(400).json({ error: "Posti disponibili esauriti per questa offerta" });
    }

    // Aggiornamento stato candidatura
    app.status = "awaiting_school";
    app.statusHistory.push({
      status: "awaiting_school",
      changedAt: new Date(),
      changedBy: req.user.id,
      role: "company",
    });

    await app.save();

    // Invio notifiche email
    try {
      const student = app.studentId;
      const school = app.schoolId;
      const attachments = [];
      if (app.cv) attachments.push(app.cv);
      if (app.coverLetter) attachments.push(app.coverLetter);
      if (app.extraAttachments && app.extraAttachments.length > 0) {
        attachments.push(...app.extraAttachments);
      }

      await sendPreAcceptanceToStudentEmail(student.email, internship.title);
      await sendPreAcceptanceToSchoolEmail(school.email, student, internship.title, attachments);
    } catch (mailError) {
      console.error("Errore durante l'invio delle email di pre-accettazione:", mailError);
    }

    return res.status(200).json({
      message: "Candidatura pre-accettata con successo",
      application: mapApplicationToDetail(app),
    });
  } catch (error) {
    console.error("Errore in preAcceptApplication:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 6. PATCH /api/v1/applications/:id/reject
export async function rejectApplication(req, res) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const internship = app.internshipId;
    if (!internship || internship.companyId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        error: "Utente con ruolo diverso da Company o non proprietario dell'offerta collegata",
      });
    }

    if (app.status !== "pending") {
      return res.status(400).json({ error: "La candidatura deve essere in stato pending" });
    }

    app.status = "rejected";
    if (rejectionReason) {
      app.rejectionReason = rejectionReason;
    }
    app.statusHistory.push({
      status: "rejected",
      changedAt: new Date(),
      changedBy: req.user.id,
      role: "company",
    });

    await app.save();

    // Invio notifica email
    try {
      const student = app.studentId;
      await sendApplicationRejectedEmail(student.email, internship.title, rejectionReason);
    } catch (mailError) {
      console.error("Errore durante l'invio dell'email di rifiuto:", mailError);
    }

    return res.status(200).json({
      message: "Candidatura rifiutata con successo",
      application: mapApplicationToDetail(app),
    });
  } catch (error) {
    console.error("Errore in rejectApplication:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 7. GET /api/v1/applications/active
export async function getActiveInternships(req, res) {
  try {
    const companyInternships = await Internship.find({ companyId: req.user.id });
    const internshipIds = companyInternships.map((i) => i._id);

    const applications = await Application.find({
      internshipId: { $in: internshipIds },
      status: "active",
    })
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    const now = new Date();

    const result = applications.map((app) => {
      const internship = app.internshipId;
      const student = app.studentId;
      const endDate = internship ? new Date(internship.endDate) : null;
      const canComplete = endDate ? now >= endDate : false;

      return {
        id: app._id.toString(),
        studentId: student?._id?.toString() || "",
        studentName: student?.name || "",
        studentSurname: student?.surname || "",
        internshipId: internship?._id?.toString() || "",
        internshipTitle: internship?.title || "",
        startDate: internship?.startDate ? new Date(internship.startDate).toISOString().split("T")[0] : "",
        endDate: internship?.endDate ? new Date(internship.endDate).toISOString().split("T")[0] : "",
        status: app.status,
        canComplete,
      };
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore in getActiveInternships:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 8. POST /api/v1/applications/:id/complete
export async function completeInternship(req, res) {
  try {
    const { id } = req.params;
    const { evaluation, feedback } = req.body;

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate("internshipId");

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const internship = app.internshipId;
    if (!internship || internship.companyId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        error: "Utente con ruolo diverso da Company o non proprietario dell'offerta collegata",
      });
    }

    if (app.status !== "active") {
      return res.status(400).json({ error: "Il tirocinio non è in stato active" });
    }

    const now = new Date();
    const endDate = new Date(internship.endDate);
    if (now < endDate) {
      return res.status(400).json({ error: "La data di fine del tirocinio non è ancora stata raggiunta" });
    }

    if (!feedback || typeof feedback !== "string" || feedback.trim() === "") {
      return res.status(400).json({ error: "Il feedback è obbligatorio" });
    }

    if (feedback.length > 1500) {
      return res.status(400).json({ error: "Il feedback non può superare i 1500 caratteri" });
    }

    if (!evaluation) {
      return res.status(400).json({ error: "La scheda di valutazione è obbligatoria" });
    }

    const categories = ["punctuality", "reliability", "technicalSkills", "autonomy", "teamwork", "communication"];
    for (const cat of categories) {
      const val = evaluation[cat];
      if (val === undefined || val === null || !Number.isInteger(val) || val < 1 || val > 4) {
        return res.status(400).json({
          error: "La scheda di valutazione è incompleta o contiene valori fuori dall'intervallo 1-4",
        });
      }
    }

    // Aggiornamento stato tirocinio a completed
    app.status = "completed";
    app.evaluation = evaluation;
    app.feedback = feedback.trim();
    app.certificateUnlocked = true;
    app.completedAt = new Date();

    app.statusHistory.push({
      status: "completed",
      changedAt: new Date(),
      changedBy: req.user.id,
      role: "company",
    });

    await app.save();

    // Invio email asincrono
    try {
      const student = app.studentId;
      const school = app.schoolId;
      await sendInternshipCompletedEmail(
        student.email,
        school.email,
        student,
        internship.title,
        evaluation,
        feedback.trim()
      );
    } catch (mailError) {
      console.error("Errore durante l'invio dell'email di conclusione tirocinio:", mailError);
    }

    return res.status(200).json(mapApplicationToDetail(app));
  } catch (error) {
    console.error("Errore in completeInternship:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}
