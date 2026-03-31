import api from "./api.js";

export const fetchTasks = (params) => api.get("/tasks", { params });
export const createTask = (payload) => api.post("/tasks", payload);
export const updateTask = (id, payload) => api.put(`/tasks/${id}`, payload);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const completeTask = (id) => api.patch(`/tasks/${id}/complete`);
export const requestCompleteTask = (id) =>
  api.patch(`/tasks/${id}/request-complete`);
export const rejectCompleteTask = (id, note) =>
  api.patch(`/tasks/${id}/reject-complete`, { note });
