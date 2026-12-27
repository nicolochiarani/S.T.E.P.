import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import {
  getMyProfile,
  getFavorites,
  addFavorite,
  removeFavorite,
  getApplications,
  getExperiences,
  getSchoolDocuments,
  downloadCertificate,
  downloadSingleSchoolDocument,
  downloadAllSchoolDocuments,
} from "../controllers/studentAreaController.js";

const router = Router();

// Tutte le rotte dell'area personale studente richiedono autenticazione e ruolo Student (US-06, US-07, US-10)
router.use(authenticateToken);
router.use(requireRole("student"));

router.get("/", getMyProfile);
router.get("/favorites", getFavorites);
router.post("/favorites/:internshipId", addFavorite);
router.delete("/favorites/:internshipId", removeFavorite);
router.get("/applications", getApplications);
router.get("/experiences", getExperiences);
router.get("/certificate", downloadCertificate);
router.get("/school-documents", getSchoolDocuments);
router.get("/school-documents/download-all", downloadAllSchoolDocuments);
router.get("/school-documents/:docId/download", downloadSingleSchoolDocument);

export default router;
