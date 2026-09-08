import { Router } from "express";
import { notImplemented } from "../controllers/notImplementedController.js";

const router = Router();
router.get("/", notImplemented);
router.get("/:id", notImplemented);
router.post("/:id/attempts", notImplemented);

export default router;
