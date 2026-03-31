import Task from "../models/Task.js";

const areDependenciesCompleted = async (taskId) => {
  // Checks whether all dependency tasks are completed before allowing completion.
  const task = await Task.findById(taskId).populate("dependencies");
  if (!task) return { ok: false, reason: "Task not found" };

  const incomplete = task.dependencies.filter(
    (dep) => dep.status !== "Completed"
  );

  if (incomplete.length > 0) {
    return {
      ok: false,
      reason: "Dependencies not completed",
      blockedBy: incomplete.map((dep) => ({
        id: dep._id,
        title: dep.title,
        status: dep.status,
      })),
    };
  }

  return { ok: true };
};

export default areDependenciesCompleted;
