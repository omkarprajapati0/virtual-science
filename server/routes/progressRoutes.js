import { Router } from "express";
import {
  getDashboardProgress,
  saveProgress,
} from "../controllers/progressController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();
router.get("/dashboard", authenticateToken, getDashboardProgress);
router.post("/", authenticateToken, saveProgress);

export default router;
