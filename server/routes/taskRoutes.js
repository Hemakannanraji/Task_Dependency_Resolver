import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  requestCompleteTask,
  completeTask,
  rejectCompleteTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", roleMiddleware(["Admin"]), createTask);
router.get("/", getTasks);
router.put("/:id", roleMiddleware(["Admin"]), updateTask);
router.delete("/:id", roleMiddleware(["Admin", "Manager"]), deleteTask);
router.patch("/:id/request-complete", requestCompleteTask);
router.patch("/:id/complete", roleMiddleware(["Admin"]), completeTask);
router.patch("/:id/reject-complete", roleMiddleware(["Admin"]), rejectCompleteTask);

export default router;
