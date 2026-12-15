import mongoose from "mongoose";
import { Application } from "../models/application.js";
import { Internship } from "../models/internship.js";
import {
  sendInternshipActivatedNotification,
  sendInternshipRejectedBySchoolNotification,
} from "../utils/mailer.js";

// 1. GET /api/v1/schools/me/internship-requests (AC-US16-01)
export async function listPendingRequests(req, res) {
  try {
    const apps = await Application.find({
      schoolId: req.user.id,
      status: "awaiting_school",
    })
      .populate("studentId")
      .populate({
        path: "internshipId",
        populate: { path: "companyId" },
      })
      .sort({ updatedAt: -1, createdAt: -1 });

    const result = apps.map((app) => ({
      id: app._id.toString(),
      studentId: app.studentId?._id?.toString() || app.studentId?.toString() || "",
      studentName: app.studentId?.name || "",
      studentSurname: app.studentId?.surname || "",
      studentEmail: app.studentId?.email || "",
      degreeCourse: app.studentId?.degreeCourse || "",
      targetLevel: app.studentId?.targetLevel || "",
      internshipId: app.internshipId?._id?.toString() || app.internshipId?.toString() || "",
      internshipTitle: app.internshipId?.title || "",
      companyId:
        app.internshipId?.companyId?._id?.toString() ||
        app.internshipId?.companyId?.toString() ||
        "",
      companyName: app.internshipId?.companyId?.name || "",
      companyEmail: app.internshipId?.companyId?.email || "",
      sector: app.internshipId?.sector || "",
      workMode: app.internshipId?.workMode || "",
      startDate: app.internshipId?.startDate,
      endDate: app.internshipId?.endDate,
      status: app.status,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    }));

    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore durante GET /schools/me/internship-requests:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 2. GET /api/v1/schools/me/internship-requests/:id (AC-US16-02)
export async function getRequestDetail(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate({
        path: "internshipId",
        populate: { path: "companyId" },
      });

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const schoolIdStr = (app.schoolId?._id || app.schoolId)?.toString();
    if (!schoolIdStr || schoolIdStr !== req.user.id.toString()) {
      return res.status(403).json({ error: "Accesso non autorizzato alla pratica di tirocinio" });
    }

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

    const extraAttachmentsMeta = (app.extraAttachments || []).map((att, i) => ({
      index: i,
      filename: att.filename,
      contentType: att.contentType,
      size: att.size,
    }));

    const statusHistory = (app.statusHistory || []).map((h) => ({
      status: h.status,
      changedAt: h.changedAt,
      changedBy: h.changedBy?.toString(),
      role: h.role,
    }));

    return res.status(200).json({
      id: app._id.toString(),
      studentId: app.studentId?._id?.toString() || app.studentId?.toString() || "",
      studentName: app.studentId?.name || "",
      studentSurname: app.studentId?.surname || "",
      studentEmail: app.studentId?.email || "",
      degreeCourse: app.studentId?.degreeCourse || "",
      targetLevel: app.studentId?.targetLevel || "",
      profilePicture: app.studentId?.profilePicture || "",
      description: app.studentId?.description || "",
      schoolName: app.schoolId?.name || "",
      internshipId: app.internshipId?._id?.toString() || app.internshipId?.toString() || "",
      internshipTitle: app.internshipId?.title || "",
      internshipDescription: app.internshipId?.description || "",
      activities: app.internshipId?.activities || "",
      requirements: app.internshipId?.requirements || "",
      sector: app.internshipId?.sector || "",
      workMode: app.internshipId?.workMode || "",
      startDate: app.internshipId?.startDate,
      endDate: app.internshipId?.endDate,
      companyId:
        app.internshipId?.companyId?._id?.toString() ||
        app.internshipId?.companyId?.toString() ||
        "",
      companyName: app.internshipId?.companyId?.name || "",
      companyEmail: app.internshipId?.companyId?.email || "",
      status: app.status,
      rejectionReason: app.rejectionReason || undefined,
      cv: cvMeta,
      coverLetter: coverLetterMeta,
      extraAttachments: extraAttachmentsMeta,
      statusHistory,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    });
  } catch (error) {
    console.error("Errore durante GET /schools/me/internship-requests/:id:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 3. GET /api/v1/schools/me/internship-requests/:id/documents/:docType (AC-US16-02)
export async function downloadRequestDocument(req, res) {
  try {
    const { id, docType } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const app = await Application.findById(id);
    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const schoolIdStr = (app.schoolId?._id || app.schoolId)?.toString();
    if (!schoolIdStr || schoolIdStr !== req.user.id.toString()) {
      return res.status(403).json({ error: "Accesso non autorizzato alla pratica di tirocinio" });
    }

    if (docType === "cv") {
      if (!app.cv || !app.cv.data) {
        return res.status(404).json({ error: "Documento non trovato" });
      }
      res.setHeader("Content-Type", app.cv.contentType || "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${app.cv.filename}"`);
      return res.send(app.cv.data);
    }

    if (docType === "coverLetter") {
      if (!app.coverLetter || !app.coverLetter.data) {
        return res.status(404).json({ error: "Documento non trovato" });
      }
      res.setHeader("Content-Type", app.coverLetter.contentType || "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${app.coverLetter.filename}"`);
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
    console.error("Errore in downloadRequestDocument:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 4. PATCH /api/v1/schools/me/internship-requests/:id/approve (AC-US16-03)
export async function approveRequest(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate({
        path: "internshipId",
        populate: { path: "companyId" },
      });

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const schoolIdStr = (app.schoolId?._id || app.schoolId)?.toString();
    if (!schoolIdStr || schoolIdStr !== req.user.id.toString()) {
      return res.status(403).json({ error: "Accesso non autorizzato alla pratica di tirocinio" });
    }

    if (app.status !== "awaiting_school") {
      return res.status(400).json({
        error: "La candidatura deve essere in stato awaiting_school per essere approvata",
      });
    }

    app.status = "active";
    app.statusHistory.push({
      status: "active",
      changedAt: new Date(),
      changedBy: req.user.id,
      role: "school",
    });

    await app.save();

    // Notifica email non bloccante
    try {
      const student = app.studentId;
      const school = app.schoolId;
      const internship = app.internshipId;
      const company = internship?.companyId;

      await sendInternshipActivatedNotification({
        studentEmail: student?.email,
        companyEmail: company?.email,
        studentName: `${student?.name || ""} ${student?.surname || ""}`.trim(),
        internshipTitle: internship?.title || "Tirocinio",
        schoolName: school?.name || "Scuola",
      });
    } catch (errMail) {
      console.error("Errore non bloccante nell'invio della notifica di attivazione:", errMail);
    }

    return res.status(200).json({
      message: "Tirocinio approvato e attivato formalmente con successo",
      application: {
        id: app._id.toString(),
        status: app.status,
        updatedAt: app.updatedAt,
      },
    });
  } catch (error) {
    console.error("Errore durante approveRequest:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 5. PATCH /api/v1/schools/me/internship-requests/:id/reject (AC-US16-04)
export async function rejectRequest(req, res) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || typeof rejectionReason !== "string" || !rejectionReason.trim()) {
      return res.status(400).json({ error: "La motivazione del rifiuto è obbligatoria" });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const app = await Application.findById(id)
      .populate("studentId")
      .populate("schoolId")
      .populate({
        path: "internshipId",
        populate: { path: "companyId" },
      });

    if (!app) {
      return res.status(404).json({ error: "Candidatura non trovata" });
    }

    const schoolIdStr = (app.schoolId?._id || app.schoolId)?.toString();
    if (!schoolIdStr || schoolIdStr !== req.user.id.toString()) {
      return res.status(403).json({ error: "Accesso non autorizzato alla pratica di tirocinio" });
    }

    if (app.status !== "awaiting_school") {
      return res.status(400).json({
        error: "La candidatura deve essere in stato awaiting_school per essere rifiutata",
      });
    }

    // Ripristino atomico del posto disponibile nell'offerta collegata
    const internship = app.internshipId;
    if (internship && internship._id) {
      await Internship.findByIdAndUpdate(internship._id, {
        $inc: { availableSpots: 1 },
      });
    }

    app.status = "rejected";
    app.rejectionReason = rejectionReason.trim();
    app.statusHistory.push({
      status: "rejected",
      changedAt: new Date(),
      changedBy: req.user.id,
      role: "school",
    });

    await app.save();

    // Notifica email non bloccante
    try {
      const student = app.studentId;
      const school = app.schoolId;
      const company = internship?.companyId;

      await sendInternshipRejectedBySchoolNotification({
        studentEmail: student?.email,
        companyEmail: company?.email,
        studentName: `${student?.name || ""} ${student?.surname || ""}`.trim(),
        internshipTitle: internship?.title || "Tirocinio",
        schoolName: school?.name || "Scuola",
        rejectionReason: app.rejectionReason,
      });
    } catch (errMail) {
      console.error("Errore non bloccante nell'invio della notifica di rifiuto scuola:", errMail);
    }

    return res.status(200).json({
      message: "Richiesta di tirocinio rifiutata con successo",
      application: {
        id: app._id.toString(),
        status: app.status,
        rejectionReason: app.rejectionReason,
        updatedAt: app.updatedAt,
      },
    });
  } catch (error) {
    console.error("Errore durante rejectRequest:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}
