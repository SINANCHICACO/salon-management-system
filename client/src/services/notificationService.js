
import api from "./api";

// ==========================================
// GET NOTIFICATIONS
// ==========================================

export const getNotifications = async (limit = 20) => {
  const response = await api.get("/notifications", {
    params: { limit },
  });

  return response.data;
};

// ==========================================
// GET UNREAD COUNT
// ==========================================

export const getUnreadNotificationCount = async () => {
  const response = await api.get("/notifications/unread-count");

  return response.data;
};

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(
    `/notifications/${notificationId}/read`
  );

  return response.data;
};

// ==========================================
// MARK ALL AS READ
// ==========================================

export const markAllNotificationsAsRead = async () => {
  const response = await api.patch("/notifications/read-all");

  return response.data;
};

// ==========================================
// DELETE ONE NOTIFICATION
// ==========================================

export const deleteNotification = async (notificationId) => {
  const response = await api.delete(
    `/notifications/${notificationId}`
  );

  return response.data;
};

// ==========================================
// CLEAR ALL READ NOTIFICATIONS
// ==========================================

export const deleteReadNotifications = async () => {
  const response = await api.delete("/notifications/read");

  return response.data;
};

const notificationService = {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteReadNotifications,
};

export default notificationService;
