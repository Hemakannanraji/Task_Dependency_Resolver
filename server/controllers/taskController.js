import Task from "../models/Task.js";
import User from "../models/User.js";
import areDependenciesCompleted from "../services/dependencyService.js";
import createNotifications from "../services/notificationService.js";

const computeEffectiveStatus = (task) => {
  // If any dependency is incomplete, the task is effectively blocked.
  if (task.status === "Completed") return "Completed";
  const hasIncompleteDeps = (task.dependencies || []).some(
    (dep) => dep.status !== "Completed"
  );
  return hasIncompleteDeps ? "Blocked" : task.status;
};

const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      dueDate,
      dependencies,
      assignedTo,
      priority,
      labels,
    } = req.body;
    const task = await Task.create({
      title,
      description,
      status: status || "Pending",
      dueDate,
      dependencies: dependencies || [],
      assignedTo: assignedTo || req.user.id,
      createdBy: req.user.id,
      priority: priority || "Medium",
      labels: labels || [],
    });

    if (task.assignedTo && String(task.assignedTo) !== String(req.user.id)) {
      await createNotifications([task.assignedTo], {
        title: "New task assigned",
        message: `You were assigned: ${task.title}`,
        type: "task_assigned",
        link: "/dashboard",
      });
    }

    return res.status(201).json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create task", error });
  }
};

const getTasks = async (req, res) => {
  try {
    const assignedToParam = req.query.assignedTo;
    const query =
      req.user.role === "Admin"
        ? assignedToParam
          ? { assignedTo: assignedToParam }
          : {}
        : { assignedTo: req.user.id };
    const tasks = await Task.find(query)
      .populate("dependencies", "title status")
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });

    const response = tasks.map((task) => ({
      ...task.toObject(),
      effectiveStatus: computeEffectiveStatus(task),
    }));

    return res.json(response);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch tasks", error });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existing = await Task.findOne({ _id: id, createdBy: req.user.id });
    if (!existing) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (updates.status === "Completed") {
      const dependencyCheck = await areDependenciesCompleted(id);
      if (!dependencyCheck.ok) {
        return res.status(400).json({
          message: dependencyCheck.reason,
          blockedBy: dependencyCheck.blockedBy || [],
        });
      }
    }

    const prevAssignedTo = existing.assignedTo
      ? String(existing.assignedTo)
      : null;
    const nextAssignedTo = updates.assignedTo
      ? String(updates.assignedTo)
      : prevAssignedTo;

    Object.assign(existing, updates);
    const task = await existing.save();

    if (nextAssignedTo && nextAssignedTo !== prevAssignedTo) {
      await createNotifications([nextAssignedTo], {
        title: "Task reassigned",
        message: `You were assigned: ${task.title}`,
        type: "task_assigned",
        link: "/dashboard",
      });
    }

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update task", error });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOneAndDelete({
      _id: id,
      createdBy: req.user.id,
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.json({ message: "Task deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete task", error });
  }
};

const requestCompleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOne({ _id: id, assignedTo: req.user.id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.completionRequested) {
      return res
        .status(400)
        .json({ message: "Completion request already submitted" });
    }

    const dependencyCheck = await areDependenciesCompleted(task._id);
    if (!dependencyCheck.ok) {
      return res.status(400).json({
        message: dependencyCheck.reason,
        blockedBy: dependencyCheck.blockedBy || [],
      });
    }

    task.completionRequested = true;
    task.completionRequestedAt = new Date();
    task.completionReviewStatus = "pending";
    await task.save();

    const admins = await User.find({ role: "Admin" }).select("_id");
    const adminIds = admins.map((a) => a._id);
    await createNotifications(adminIds, {
      title: "Completion request",
      message: `${req.user.name || "A user"} requested completion: ${task.title}`,
      type: "completion_requested",
      link: "/dashboard",
    });

    return res.json({ message: "Completion request submitted", task });
  } catch (error) {
    return res.status(500).json({ message: "Failed to request completion", error });
  }
};

const completeTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOne({ _id: id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (!task.completionRequested || task.completionReviewStatus !== "pending") {
      return res
        .status(400)
        .json({ message: "Completion not requested by user yet" });
    }

    const dependencyCheck = await areDependenciesCompleted(task._id);
    if (!dependencyCheck.ok) {
      return res.status(400).json({
        message: dependencyCheck.reason,
        blockedBy: dependencyCheck.blockedBy || [],
      });
    }

    task.status = "Completed";
    task.completionRequested = false;
    task.completionReviewStatus = "approved";
    task.completionReviewedAt = new Date();
    await task.save();

    if (task.assignedTo) {
      await createNotifications([task.assignedTo], {
        title: "Task approved",
        message: `Completion approved: ${task.title}`,
        type: "completion_approved",
        link: "/dashboard",
      });
    }

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to complete task", error });
  }
};

const rejectCompleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { note } = req.body;
    const task = await Task.findOne({ _id: id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (!task.completionRequested || task.completionReviewStatus !== "pending") {
      return res
        .status(400)
        .json({ message: "No pending completion request to reject" });
    }

    task.completionRequested = false;
    task.completionReviewStatus = "rejected";
    task.completionReviewedAt = new Date();
    task.completionReviewNote = note || "";
    await task.save();

    if (task.assignedTo) {
      await createNotifications([task.assignedTo], {
        title: "Completion rejected",
        message: `Completion rejected: ${task.title}`,
        type: "completion_rejected",
        link: "/dashboard",
      });
    }

    return res.json({ message: "Completion request rejected", task });
  } catch (error) {
    return res.status(500).json({ message: "Failed to reject completion", error });
  }
};

export {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  requestCompleteTask,
  completeTask,
  rejectCompleteTask,
};
