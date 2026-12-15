import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import {
  listPendingRequests,
  getRequestDetail,
  downloadRequestDocument,
  approveRequest,
  rejectRequest,
} from "../controllers/schoolInternshipRequestController.js";

const router = Router();

// Tutte le rotte di gestione richieste di tirocinio scuola richiedono autenticazione e ruolo School (US-16)
router.use(authenticateToken);
router.use(requireRole("school"));

router.get("/", listPendingRequests);
router.get("/:id", getRequestDetail);
router.get("/:id/documents/:docType", downloadRequestDocument);
router.patch("/:id/approve", approveRequest);
router.patch("/:id/reject", rejectRequest);

export default router;
