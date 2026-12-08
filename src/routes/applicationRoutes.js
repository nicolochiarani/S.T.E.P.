import { Router } from "express";
import {
  getAwaitingSchoolApplications,
  getApplicationDetail,
  getApplicationDocument,
  preAcceptApplication,
  rejectApplication,
  getActiveInternships,
  completeInternship,
} from "../controllers/applicationController.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = Router();

// Tutte le rotte delle candidature richiedono autenticazione e ruolo Company
router.use(authenticateToken);
router.use(requireRole("company"));

router.get("/active", getActiveInternships);
router.get("/awaiting-school", getAwaitingSchoolApplications);
router.get("/:id", getApplicationDetail);
router.get("/:id/documents/:docType", getApplicationDocument);
router.patch("/:id/pre-accept", preAcceptApplication);
router.patch("/:id/reject", rejectApplication);
router.post("/:id/complete", completeInternship);

export default router;
