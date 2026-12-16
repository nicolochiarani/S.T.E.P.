import mongoose from "mongoose";
import { Student } from "../models/student.js";
import { School } from "../models/school.js";
import { Internship } from "../models/internship.js";
import { Application } from "../models/application.js";
import { SchoolDocument } from "../models/schoolDocument.js";
import { generateCertificatePdf } from "../utils/certificatePdfGenerator.js";

function toId(value) {
  if (!value) return "";
  if (typeof value === "object" && value._id) return value._id.toString();
  return value.toString();
}

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toISOString().split("T")[0];
}

function mapStudent(student) {
  return {
    id: toId(student._id),
    email: student.email,
    name: student.name,
    surname: student.surname,
    birthDate: formatDate(student.birthDate),
    degreeCourse: student.degreeCourse,
    targetLevel: student.targetLevel,
    schoolId: toId(student.schoolId),
    role: student.role,
    profilePicture: student.profilePicture,
    description: student.description,
  };
}

function mapSchool(school) {
  return {
    id: toId(school._id),
    vatNumber: school.vatNumber,
    name: school.name,
    schoolType: school.schoolType,
    domain: school.domain,
    email: school.email,
    role: school.role,
    profilePicture: school.profilePicture,
    description: school.description,
  };
}

function mapInternshipSummary(internship) {
  const company = internship.companyId;
  return {
    id: toId(internship._id),
    title: internship.title,
    description: internship.description,
    sector: internship.sector,
    workMode: internship.workMode,
    target: internship.target,
    startDate: formatDate(internship.startDate),
    endDate: formatDate(internship.endDate),
    availableSpots: internship.availableSpots,
    status: internship.status,
    companyId: toId(company),
    companyName: company?.name || "",
    createdAt: internship.createdAt,
  };
}

async function buildFavoritesList(favoriteIds) {
  if (!favoriteIds || favoriteIds.length === 0) {
    return [];
  }
  const internships = await Internship.find({ _id: { $in: favoriteIds } })
    .populate("companyId")
    .select("-coverImage.data -attachments.data");

  const byId = new Map(internships.map((item) => [item._id.toString(), item]));
  return favoriteIds
    .map((id) => byId.get(id.toString()))
    .filter(Boolean)
    .map(mapInternshipSummary);
}

async function findStudentByIdSafe(studentId) {
  if (!mongoose.isValidObjectId(studentId)) {
    return null;
  }
  return Student.findById(studentId);
}

// 1. GET /api/v1/students/me
export async function getMyProfile(req, res) {
  try {
    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const school = await School.findById(student.schoolId);
    if (!school) {
      return res.status(404).json({ error: "Scuola associata non trovata" });
    }

    return res.status(200).json({
      student: mapStudent(student),
      school: mapSchool(school),
    });
  } catch (error) {
    console.error("Errore durante GET /students/me:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 2. GET /api/v1/students/me/favorites (AC-US06-01)
export async function getFavorites(req, res) {
  try {
    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const favorites = await buildFavoritesList(student.favoriteInternships);
    return res.status(200).json(favorites);
  } catch (error) {
    console.error("Errore durante GET /students/me/favorites:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 3. DELETE /api/v1/students/me/favorites/:internshipId (AC-US06-01)
export async function removeFavorite(req, res) {
  try {
    const { internshipId } = req.params;
    if (!mongoose.isValidObjectId(internshipId)) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const isFavorite = (student.favoriteInternships || []).some(
      (id) => id.toString() === internshipId
    );
    if (!isFavorite) {
      return res.status(404).json({ error: "Offerta non presente nei preferiti" });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      { $pull: { favoriteInternships: internshipId } },
      { new: true }
    );

    const interestedCount = await Student.countDocuments({ favoriteInternships: internshipId });
    const favorites = await buildFavoritesList(updatedStudent?.favoriteInternships || []);
    return res.status(200).json({
      message: "Offerta rimossa dai preferiti",
      favorites,
      internshipId,
      isFavorite: false,
      interestedCount,
    });
  } catch (error) {
    console.error("Errore durante DELETE /students/me/favorites/:internshipId:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 3b. POST /api/v1/students/me/favorites/:internshipId (US-09)
export async function addFavorite(req, res) {
  try {
    const { internshipId } = req.params;
    if (!mongoose.isValidObjectId(internshipId)) {
      return res.status(400).json({ error: "Identificativo offerta non valido" });
    }

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ error: "Offerta di tirocinio non trovata" });
    }

    if (internship.status === "archived") {
      return res.status(400).json({ error: "Non è possibile aggiungere ai preferiti un'offerta archiviata" });
    }

    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      { $addToSet: { favoriteInternships: internshipId } },
      { new: true }
    );

    const interestedCount = await Student.countDocuments({ favoriteInternships: internshipId });
    return res.status(200).json({
      message: "Offerta aggiunta ai preferiti con successo",
      internshipId,
      isFavorite: true,
      interestedCount,
    });
  } catch (error) {
    console.error("Errore durante POST /students/me/favorites/:internshipId:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 4. GET /api/v1/students/me/applications (AC-US06-02)
export async function getApplications(req, res) {
  try {
    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const applications = await Application.find({ studentId: student._id })
      .populate({
        path: "internshipId",
        select: "-coverImage.data -attachments.data",
        populate: { path: "companyId" },
      })
      .sort({ createdAt: -1 });

    const result = applications.map((app) => {
      const internship = app.internshipId;
      const company = internship?.companyId;
      return {
        id: toId(app._id),
        internshipId: toId(internship),
        internshipTitle: internship?.title || "",
        companyId: toId(company),
        companyName: company?.name || "",
        sector: internship?.sector || "",
        workMode: internship?.workMode || "",
        startDate: formatDate(internship?.startDate),
        endDate: formatDate(internship?.endDate),
        status: app.status,
        rejectionReason: app.rejectionReason || undefined,
        statusHistory: (app.statusHistory || []).map((hist) => ({
          status: hist.status,
          changedAt: hist.changedAt,
          role: hist.role,
        })),
        createdAt: app.createdAt,
        updatedAt: app.updatedAt,
      };
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore durante GET /students/me/applications:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 5. GET /api/v1/students/me/experiences (AC-US06-02)
export async function getExperiences(req, res) {
  try {
    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const completedApps = await Application.find({
      studentId: student._id,
      status: "completed",
    })
      .populate({
        path: "internshipId",
        select: "-coverImage.data -attachments.data",
        populate: { path: "companyId" },
      })
      .sort({ completedAt: -1 });

    const result = completedApps.map((app) => {
      const internship = app.internshipId;
      const company = internship?.companyId;
      const evaluation =
        app.evaluation && app.evaluation.punctuality
          ? {
              punctuality: app.evaluation.punctuality,
              reliability: app.evaluation.reliability,
              technicalSkills: app.evaluation.technicalSkills,
              autonomy: app.evaluation.autonomy,
              teamwork: app.evaluation.teamwork,
              communication: app.evaluation.communication,
            }
          : undefined;

      return {
        id: toId(app._id),
        internshipTitle: internship?.title || "",
        companyName: company?.name || "",
        sector: internship?.sector || "",
        startDate: formatDate(internship?.startDate),
        endDate: formatDate(internship?.endDate),
        completedAt: app.completedAt,
        evaluation,
        feedback: app.feedback || undefined,
        certificateUnlocked: Boolean(app.certificateUnlocked),
      };
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore durante GET /students/me/experiences:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 6. GET /api/v1/students/me/school-documents (AC-US06-03)
export async function getSchoolDocuments(req, res) {
  try {
    const student = await findStudentByIdSafe(req.user.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const school = await School.findById(student.schoolId);
    if (!school) {
      return res.status(404).json({ error: "Scuola associata non trovata" });
    }

    const docs = await SchoolDocument.find({ schoolId: school._id, active: true })
      .select("-fileData")
      .sort({ createdAt: -1 });

    const documents = docs.map((doc) => ({
      id: toId(doc._id),
      title: doc.title,
      description: doc.description || undefined,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      fileSize: doc.fileSize,
      createdAt: doc.createdAt,
    }));

    const payload = {
      school: {
        id: toId(school._id),
        name: school.name,
        schoolType: school.schoolType,
      },
      documents,
    };

    if (documents.length === 0) {
      payload.message = "La tua scuola non ha ancora caricato documenti.";
    }

    return res.status(200).json(payload);
  } catch (error) {
    console.error("Errore durante GET /students/me/school-documents:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 7. GET /api/v1/students/me/certificate (US-07, AC-US07-01, AC-US07-02)
export async function downloadCertificate(req, res) {
  try {
    if (req.user && req.user.role !== "student") {
      return res.status(403).json({ error: "Utente autenticato con ruolo diverso da Student" });
    }

    const student = await findStudentByIdSafe(req.user?.id);
    if (!student) {
      return res.status(404).json({ error: "Studente non trovato" });
    }

    const school = await School.findById(student.schoolId);
    if (!school) {
      return res.status(404).json({ error: "Scuola associata non trovata" });
    }

    const lang = req.query.lang === "en" ? "en" : "it";

    const completedApps = await Application.find({
      studentId: student._id,
      status: "completed",
      certificateUnlocked: true,
    })
      .populate({
        path: "internshipId",
        select: "-coverImage.data -attachments.data",
        populate: { path: "companyId" },
      })
      .sort({ completedAt: -1 });

    if (!completedApps || completedApps.length === 0) {
      return res.status(400).json({
        error: "Nessun tirocinio completato disponibile per generare l'attestato",
      });
    }

    const pdfBuffer = await generateCertificatePdf({
      student,
      school,
      experiences: completedApps,
      lang,
    });

    const sanitize = (str) =>
      (str || "")
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

    const safeSurname = sanitize(student.surname) || "studente";
    const safeName = sanitize(student.name) || "anonimo";
    const filename = `attestato-tirocini-${safeSurname}-${safeName}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Errore durante GET /students/me/certificate:", error);
    return res.status(500).json({ error: "Errore interno durante la generazione dell'attestato" });
  }
}
