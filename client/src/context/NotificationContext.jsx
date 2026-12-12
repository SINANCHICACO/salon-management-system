
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getNotifications,
  markNotificationAsRead as markNotificationApi,
  markAllNotificationsAsRead as markAllNotificationsApi,
  deleteNotification as deleteNotificationApi,
  deleteReadNotifications as deleteReadNotificationsApi,
} from "../services/notificationService";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ==========================================
  // FETCH NOTIFICATIONS
  // ==========================================

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await getNotifications(30);

      setNotifications(response.notifications || []);
      setUnreadCount(
        response.unreadCount ??
        (response.notifications || []).filter(
          (notification) => !notification.isRead
        ).length
      );
    } catch (err) {
      console.error("Fetch notifications error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  // ==========================================
  // INITIAL LOAD AND AUTO REFRESH
  // ==========================================

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setError(null);
      return;
    }

    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [user, fetchNotifications]);

  // ==========================================
  // MARK ONE NOTIFICATION AS READ
  // ==========================================

  const markAsRead = async (notificationId) => {
    try {
      await markNotificationApi(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? {
                ...notification,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));

      return true;
    } catch (err) {
      console.error("Mark notification as read error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to mark notification as read."
      );

      return false;
    }
  };

  // ==========================================
  // MARK ALL NOTIFICATIONS AS READ
  // ==========================================

  const markAllAsRead = async () => {
    try {
      await markAllNotificationsApi();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt || new Date().toISOString(),
        }))
      );

      setUnreadCount(0);

      return true;
    } catch (err) {
      console.error("Mark all notifications as read error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to update notifications."
      );

      return false;
    }
  };

  // ==========================================
  // DELETE ONE NOTIFICATION
  // ==========================================

  const removeNotification = async (notificationId) => {
    try {
      await deleteNotificationApi(notificationId);

      const deletedNotification = notifications.find(
        (notification) => notification._id === notificationId
      );

      setNotifications((previous) =>
        previous.filter(
          (notification) => notification._id !== notificationId
        )
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      return true;
    } catch (err) {
      console.error("Delete notification error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to delete notification."
      );

      return false;
    }
  };

  // ==========================================
  // CLEAR READ NOTIFICATIONS
  // ==========================================

  const clearReadNotifications = async () => {
    try {
      await deleteReadNotificationsApi();

      setNotifications((previous) =>
        previous.filter((notification) => !notification.isRead)
      );

      return true;
    } catch (err) {
      console.error("Clear read notifications error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to clear read notifications."
      );

      return false;
    }
  };

  const value = {
    notifications,
    unreadCount,
    loading,
    error,

    fetchNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearReadNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

// ==========================================
// CUSTOM HOOK
// ==========================================

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider"
    );
  }

  return context;
}
