import api from "./api.js";

export const fetchReport = () => api.get("/admin/report");
