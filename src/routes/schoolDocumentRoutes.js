import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import {
  handleDocumentUpload,
  listSchoolDocuments,
  uploadSchoolDocument,
  updateSchoolDocument,
  downloadSchoolDocument,
  deleteSchoolDocument,
} from "../controllers/schoolDocumentController.js";

const router = Router();

// Tutte le rotte di gestione modulistica scuola richiedono autenticazione e ruolo School (US-15)
router.use(authenticateToken);
router.use(requireRole("school"));

router.get("/", listSchoolDocuments);
router.post("/", handleDocumentUpload, uploadSchoolDocument);
router.patch("/:documentId", handleDocumentUpload, updateSchoolDocument);
router.get("/:documentId/download", downloadSchoolDocument);
router.delete("/:documentId", deleteSchoolDocument);

export default router;
