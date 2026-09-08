import { Router } from "express";
import { listUsers } from "../controllers/userController.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";

const router = Router();
router.get("/", authenticateToken, authorizeRoles("admin"), listUsers);
router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  (request, response) => {
    response
      .status(501)
      .json({ success: false, error: "User detail is not implemented yet" });
  },
);

export default router;
