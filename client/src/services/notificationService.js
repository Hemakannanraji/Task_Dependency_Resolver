import api from "./api.js";

export const fetchNotifications = () => api.get("/notifications");
export const fetchUnreadCount = () => api.get("/notifications/unread-count");
export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () =>
  api.patch("/notifications/read-all");
