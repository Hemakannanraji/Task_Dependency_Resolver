import api from "./api.js";

export const fetchAdminSummary = () => api.get("/admin/summary");
export const fetchUsers = () => api.get("/admin/users");
export const fetchRequestsCount = () => api.get("/admin/requests-count");
