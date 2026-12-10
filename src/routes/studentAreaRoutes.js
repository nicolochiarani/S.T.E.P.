import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import {
  getMyProfile,
  getFavorites,
  removeFavorite,
  getApplications,
  getExperiences,
  getSchoolDocuments,
} from "../controllers/studentAreaController.js";

const router = Router();

// Tutte le rotte dell'area personale studente richiedono autenticazione e ruolo Student (US-06)
router.use(authenticateToken);
router.use(requireRole("student"));

router.get("/", getMyProfile);
router.get("/favorites", getFavorites);
router.delete("/favorites/:internshipId", removeFavorite);
router.get("/applications", getApplications);
router.get("/experiences", getExperiences);
router.get("/school-documents", getSchoolDocuments);

export default router;
