import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { getMe, updateMe, deleteMe } from "../controllers/userController.js";

const router = express.Router();

router.get("/me", authenticateToken, getMe);
router.patch("/me", authenticateToken, updateMe);
router.delete("/me", authenticateToken, deleteMe);

export default router;
