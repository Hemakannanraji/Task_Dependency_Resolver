export const hasBlockingDependencies = (task) => {
  if (!task.dependencies || task.dependencies.length === 0) return false;
  return task.dependencies.some((dep) => dep.status !== "Completed");
};
