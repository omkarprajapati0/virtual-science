import { Router } from "express";
import {
  getExperiment,
  listExperiments,
} from "../controllers/experimentController.js";

const router = Router();
router.get("/", listExperiments);
router.get("/:id", getExperiment);

export default router;
