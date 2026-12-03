import { Router } from "express";
import { verifyVat, registerCompany } from "../controllers/companyController.js";

const router = Router();

router.post("/verify-vat", verifyVat);
router.post("/register", registerCompany);

export default router;
