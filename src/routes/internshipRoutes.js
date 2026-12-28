import { Router } from "express";
import multer from "multer";
import path from "path";
import {
  createInternship,
  getCompanyInternships,
  updateInternship,
  archiveInternship,
  searchInternships,
  getInternshipDetailForStudent,
  applyForInternship,
} from "../controllers/internshipController.js";
import { getInternshipApplications } from "../controllers/applicationController.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import { parseInternshipMedia } from "../middleware/upload.js";

const router = Router();

// Configurazione multer per la candidatura rapida dello studente (US-17)
const ALLOWED_DOC_MIMES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const ALLOWED_DOC_EXTS = [".pdf", ".doc", ".docx"];

const ALLOWED_EXTRA_MIMES = [
  ...ALLOWED_DOC_MIMES,
  "image/jpeg",
  "image/png",
];
const ALLOWED_EXTRA_EXTS = [...ALLOWED_DOC_EXTS, ".jpg", ".jpeg", ".png"];

const MAX_APPLICATION_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file

const applicationUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_APPLICATION_FILE_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.fieldname === "cv" || file.fieldname === "coverLetter") {
      const isMimeOk = ALLOWED_DOC_MIMES.includes(file.mimetype);
      const isExtOk = ALLOWED_DOC_EXTS.includes(ext);
      if (isMimeOk || isExtOk) {
        cb(null, true);
      } else {
        cb(new Error(`Formato file non supportato per ${file.fieldname}. Formati consentiti: PDF, DOC, DOCX`));
      }
    } else if (file.fieldname === "extraAttachments") {
      const isMimeOk = ALLOWED_EXTRA_MIMES.includes(file.mimetype);
      const isExtOk = ALLOWED_EXTRA_EXTS.includes(ext);
      if (isMimeOk || isExtOk) {
        cb(null, true);
      } else {
        cb(new Error(`Formato allegato extra '${file.originalname}' non supportato. Formati consentiti: PDF, DOC, DOCX, JPEG, PNG`));
      }
    } else {
      cb(new Error(`Campo file imprevisto: ${file.fieldname}`));
    }
  },
}).fields([
  { name: "cv", maxCount: 1 },
  { name: "coverLetter", maxCount: 1 },
  { name: "extraAttachments", maxCount: 3 },
]);

function parseApplicationUpload(req, res, next) {
  applicationUpload(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          error: "La dimensione del file supera il limite massimo consentito di 5 MB",
        });
      }
      if (err.code === "LIMIT_UNEXPECTED_FILE" || err.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          error: "Numero massimo di allegati superato o campo file imprevisto",
        });
      }
      return res.status(400).json({
        error: err.message || "Errore durante il caricamento dei file della candidatura",
      });
    }
    next();
  });
}

router.get(
  "/search",
  authenticateToken,
  requireRole("student"),
  searchInternships
);

router.get(
  "/:internshipId/applications",
  authenticateToken,
  requireRole("company"),
  getInternshipApplications
);

router.get(
  "/company",
  authenticateToken,
  requireRole("company"),
  getCompanyInternships
);

router.get(
  "/:id",
  authenticateToken,
  requireRole("student"),
  getInternshipDetailForStudent
);

router.post(
  "/:id/apply",
  authenticateToken,
  requireRole("student"),
  parseApplicationUpload,
  applyForInternship
);

router.post(
  "/",
  authenticateToken,
  requireRole("company"),
  parseInternshipMedia,
  createInternship
);

router.put(
  "/:id",
  authenticateToken,
  requireRole("company"),
  parseInternshipMedia,
  updateInternship
);

router.patch(
  "/:id/archive",
  authenticateToken,
  requireRole("company"),
  archiveInternship
);

export default router;
