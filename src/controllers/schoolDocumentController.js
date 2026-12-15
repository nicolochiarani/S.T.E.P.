import mongoose from "mongoose";
import multer from "multer";
import path from "path";
import { SchoolDocument } from "../models/schoolDocument.js";

// Tipi MIME ed estensioni consentiti (spec.md: PDF, DOC, DOCX, ODT, JPEG, JPG, PNG)
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.oasis.opendocument.text",
  "image/jpeg",
  "image/png",
];

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".odt", ".jpeg", ".jpg", ".png"];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Configurazione multer con storage in memoria (Buffer)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isMimeAllowed = ALLOWED_MIME_TYPES.includes(file.mimetype);
    const isExtAllowed = ALLOWED_EXTENSIONS.includes(ext);

    if (isMimeAllowed || isExtAllowed) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Formato file non supportato. Formati consentiti: PDF, DOC, DOCX, ODT, JPEG, PNG"
        )
      );
    }
  },
});

// Middleware di upload con gestione esplicita degli errori multer
export function handleDocumentUpload(req, res, next) {
  upload.single("file")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          error: "La dimensione del file supera il limite massimo consentito di 10 MB",
        });
      }
      return res.status(400).json({
        error: err.message || "Errore durante il caricamento del file",
      });
    }
    next();
  });
}

function mapDocumentSummary(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description || undefined,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

// 1. GET /api/v1/schools/me/documents (AC-US15-03)
export async function listSchoolDocuments(req, res) {
  try {
    const docs = await SchoolDocument.find({ schoolId: req.user.id })
      .select("-fileData")
      .sort({ createdAt: -1 });

    const result = docs.map(mapDocumentSummary);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Errore durante GET /schools/me/documents:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 2. POST /api/v1/schools/me/documents (AC-US15-01, AC-US15-02)
export async function uploadSchoolDocument(req, res) {
  try {
    const { title, description } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Il titolo del documento è obbligatorio" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "File obbligatorio mancante" });
    }

    let isActive = true;
    if (req.body.active !== undefined) {
      isActive = req.body.active === true || req.body.active === "true";
    }

    const newDoc = await SchoolDocument.create({
      schoolId: req.user.id,
      title: title.trim(),
      description: description && typeof description === "string" ? description.trim() : undefined,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      fileData: req.file.buffer,
      active: isActive,
    });

    return res.status(201).json(mapDocumentSummary(newDoc));
  } catch (error) {
    console.error("Errore durante POST /schools/me/documents:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 3. PATCH /api/v1/schools/me/documents/:documentId (AC-US15-04, AC-US15-06)
export async function updateSchoolDocument(req, res) {
  try {
    const { documentId } = req.params;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(404).json({ error: "Documento non trovato" });
    }

    const doc = await SchoolDocument.findById(documentId);
    if (!doc) {
      return res.status(404).json({ error: "Documento non trovato" });
    }

    // Verifica isolamento multi-tenant (la scuola può modificare solo i propri documenti)
    if (doc.schoolId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Accesso non autorizzato al documento della scuola" });
    }

    const hasTitle = req.body.title !== undefined;
    const hasDesc = req.body.description !== undefined;
    const hasActive = req.body.active !== undefined;
    const hasFile = !!req.file;

    if (!hasTitle && !hasDesc && !hasActive && !hasFile) {
      return res.status(400).json({ error: "Nessun dato fornito per l'aggiornamento" });
    }

    if (hasTitle) {
      if (typeof req.body.title !== "string" || !req.body.title.trim()) {
        return res.status(400).json({ error: "Il titolo del documento non può essere vuoto" });
      }
      doc.title = req.body.title.trim();
    }

    if (hasDesc) {
      doc.description =
        req.body.description && typeof req.body.description === "string"
          ? req.body.description.trim()
          : undefined;
    }

    if (hasActive) {
      doc.active = req.body.active === true || req.body.active === "true";
    }

    if (hasFile) {
      doc.fileName = req.file.originalname;
      doc.mimeType = req.file.mimetype;
      doc.fileSize = req.file.size;
      doc.fileData = req.file.buffer;
    }

    await doc.save();

    return res.status(200).json(mapDocumentSummary(doc));
  } catch (error) {
    console.error("Errore durante PATCH /schools/me/documents/:documentId:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 4. GET /api/v1/schools/me/documents/:documentId/download (AC-US15-05, AC-US15-06)
export async function downloadSchoolDocument(req, res) {
  try {
    const { documentId } = req.params;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(404).json({ error: "Documento non trovato" });
    }

    const doc = await SchoolDocument.findById(documentId);
    if (!doc) {
      return res.status(404).json({ error: "Documento non trovato" });
    }

    // Verifica isolamento multi-tenant
    if (doc.schoolId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Accesso non autorizzato al documento della scuola" });
    }

    const safeFileName = doc.fileName.replace(/["\r\n]/g, "");
    res.setHeader("Content-Type", doc.mimeType || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}"`);
    res.setHeader("Content-Length", doc.fileSize);

    return res.status(200).send(doc.fileData);
  } catch (error) {
    console.error("Errore durante GET /schools/me/documents/:documentId/download:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}

// 5. DELETE /api/v1/schools/me/documents/:documentId (AC-US15-05, AC-US15-06)
export async function deleteSchoolDocument(req, res) {
  try {
    const { documentId } = req.params;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(404).json({ error: "Documento non trovato" });
    }

    const doc = await SchoolDocument.findById(documentId);
    if (!doc) {
      return res.status(404).json({ error: "Documento non trovato" });
    }

    // Verifica isolamento multi-tenant
    if (doc.schoolId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Accesso non autorizzato al documento della scuola" });
    }

    await SchoolDocument.findByIdAndDelete(documentId);

    return res.status(200).json({
      message: "Documento eliminato con successo",
      id: documentId,
    });
  } catch (error) {
    console.error("Errore durante DELETE /schools/me/documents/:documentId:", error);
    return res.status(500).json({ error: "Errore interno del server" });
  }
}
