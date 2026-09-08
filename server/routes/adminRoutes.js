import { Router } from "express";
import {
  createExperiment,
  deleteExperiment,
  listAdminExperiments,
  listQuizPerformance,
  listStudentProgress,
  listStudents,
  updateExperiment,
} from "../controllers/adminController.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";

const router = Router();
router.use(authenticateToken, authorizeRoles("admin"));
router.get("/experiments", listAdminExperiments);
router.post("/experiments", createExperiment);
router.patch("/experiments/:id", updateExperiment);
router.delete("/experiments/:id", deleteExperiment);
router.get("/students", listStudents);
router.get("/progress", listStudentProgress);
router.get("/performance", listQuizPerformance);

export default router;
