import { Router } from "express";
import { verifyGoogle, completeRegistration } from "../controllers/studentController.js";

const router = Router();

router.post("/verify-google", verifyGoogle);
router.post("/complete-registration", completeRegistration);

export default router;
