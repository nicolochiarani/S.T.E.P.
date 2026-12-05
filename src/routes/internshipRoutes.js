import { Router } from "express";
import { createInternship } from "../controllers/internshipController.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import { parseInternshipMedia } from "../middleware/upload.js";

const router = Router();

router.post(
  "/",
  authenticateToken,
  requireRole("company"),
  parseInternshipMedia,
  createInternship
);

export default router;
