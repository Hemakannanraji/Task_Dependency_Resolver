import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import {
  getAdminSummary,
  getCompletionRequestsCount,
} from "../controllers/adminController.js";
import { getReport } from "../controllers/reportController.js";
import User from "../models/User.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware(["Admin"]));

router.get("/summary", getAdminSummary);
router.get("/requests-count", getCompletionRequestsCount);
router.get("/report", getReport);
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "Admin" } }, "name email role");
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users" });
  }
});

export default router;
