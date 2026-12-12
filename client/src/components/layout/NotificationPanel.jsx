
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  Clock,
  Building2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";
import "./NotificationPanel.css";

export default function NotificationPanel({ onClose }) {
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearReadNotifications,
  } = useNotifications();

  // ==========================================
  // NOTIFICATION ICON
  // ==========================================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "business_approved":
      case "business_reactivated":
        return <CheckCircle2 size={19} />;

      case "business_rejected":
      case "business_suspended":
        return <AlertCircle size={19} />;

      case "business_submitted":
        return <Clock size={19} />;

      default:
        return <Building2 size={19} />;
    }
  };

  // ==========================================
  // TIME FORMAT
  // ==========================================

  const formatTime = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) {
      return "";
    }

    const now = new Date();
    const difference = now - notificationDate;

    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hr ago`;
    if (days < 7) return `${days} days ago`;

    return notificationDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // OPEN NOTIFICATION
  // ==========================================

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    if (
      notification.actionUrl &&
      notification.actionUrl.startsWith("/")
    ) {
      navigate(notification.actionUrl);
      onClose?.();
    }
  };

  // ==========================================
  // DELETE NOTIFICATION
  // ==========================================

  const handleDelete = async (event, notificationId) => {
    event.stopPropagation();
    await removeNotification(notificationId);
  };

  return (
    <div
      className="notification-panel"
      role="dialog"
      aria-label="Notifications"
    >
      {/* HEADER */}

      <div className="notification-panel-header">
        <div>
          <h3>Notifications</h3>

          <p>
            {unreadCount > 0
              ? `${unreadCount} unread notifications`
              : "You're all caught up"}
          </p>
        </div>

        <button
          type="button"
          className="notification-close"
          onClick={onClose}
          aria-label="Close notifications"
        >
          <X size={19} />
        </button>
      </div>

      {/* ACTIONS */}

      {notifications.length > 0 && (
        <div className="notification-actions">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={15} />
            Mark all as read
          </button>

          <button
            type="button"
            onClick={clearReadNotifications}
            disabled={
              !notifications.some(
                (notification) => notification.isRead
              )
            }
          >
            <Trash2 size={15} />
            Clear read
          </button>
        </div>
      )}

      {/* NOTIFICATION LIST */}

      <div className="notification-list">
        {loading && notifications.length === 0 ? (
          <div className="notification-empty">
            <span>Loading notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <div className="notification-empty-icon">
              <Bell size={25} />
            </div>

            <h4>No notifications yet</h4>

            <p>
              We'll let you know when something important happens.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification._id}
              className={`notification-item ${
                notification.isRead ? "read" : "unread"
              }`}
              onClick={() =>
                handleNotificationClick(notification)
              }
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  handleNotificationClick(notification);
                }
              }}
            >
              <div className="notification-item-icon">
                {getNotificationIcon(notification.type)}
              </div>

              <div className="notification-item-content">
                <div className="notification-item-title">
                  <h4>{notification.title}</h4>

                  {!notification.isRead && (
                    <span className="notification-unread-dot" />
                  )}
                </div>

                <p>{notification.message}</p>

                {notification.business?.name && (
                  <span className="notification-business-name">
                    {notification.business.name}
                  </span>
                )}

                <span className="notification-time">
                  {formatTime(notification.createdAt)}
                </span>
              </div>

              <button
                type="button"
                className="notification-delete"
                onClick={(event) =>
                  handleDelete(event, notification._id)
                }
                aria-label="Delete notification"
                title="Delete notification"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* FOOTER */}

      {notifications.length > 0 && (
        <div className="notification-panel-footer">
          Showing {notifications.length} notifications
        </div>
      )}
    </div>
  );
}
