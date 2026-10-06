import learningRoutes from "./learningRoutes.js";
import { Router } from "express";
import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import experimentRoutes from "./experimentRoutes.js";
import progressRoutes from "./progressRoutes.js";
import quizRoutes from "./quizRoutes.js";
import userRoutes from "./userRoutes.js";

const router = Router();
router.use("/learning", learningRoutes);
router.use("/admin", adminRoutes);
router.use("/auth", authRoutes);
router.use("/experiments", experimentRoutes);
router.use("/quizzes", quizRoutes);
router.use("/progress", progressRoutes);
router.use("/users", userRoutes);

export default router;
