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
} from "../controllers/studentAreaController.js";

const router = Router();

// Tutte le rotte dell'area personale studente richiedono autenticazione e ruolo Student (US-06, US-07)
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

export default router;
