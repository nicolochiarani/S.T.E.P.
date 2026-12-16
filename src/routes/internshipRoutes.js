import { Router } from "express";
import {
  createInternship,
  getCompanyInternships,
  updateInternship,
  archiveInternship,
  searchInternships,
  getInternshipDetailForStudent,
} from "../controllers/internshipController.js";
import { getInternshipApplications } from "../controllers/applicationController.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import { parseInternshipMedia } from "../middleware/upload.js";

const router = Router();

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
