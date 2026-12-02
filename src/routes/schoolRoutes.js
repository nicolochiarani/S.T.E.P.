import { Router } from "express";
import { verifyVat, registerSchool } from "../controllers/schoolController.js";

const router = Router();

router.post("/verify-vat", verifyVat);
router.post("/register", registerSchool);

export default router;
