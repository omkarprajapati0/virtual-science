import { Router } from "express";
import {
  currentUser,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", authenticateToken, logout);
router.get("/me", authenticateToken, currentUser);

export default router;
