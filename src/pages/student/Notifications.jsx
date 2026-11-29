
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Clock,
  Ticket,
  Megaphone,
  Info,
  ArrowLeft,
  Trash2,
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    type: "token",
    title: "Your token is confirmed",
    message: "Your token QF328 for Accounts - Fee Enquiry has been generated successfully.",
    time: "10 minutes ago",
    read: false,
  },
  {
    id: 2,
    type: "queue",
    title: "Queue position updated",
    message: "Your current queue position is 4. Please stay nearby.",
    time: "30 minutes ago",
    read: false,
  },
  {
    id: 3,
    type: "announcement",
    title: "Library service announcement",
    message: "The library counter will remain open until 4:30 PM today.",
    time: "2 hours ago",
    read: true,
  },
  {
    id: 4,
    type: "info",
    title: "Welcome to QueueFlow",
    message: "You can now generate tokens and track your waiting time online.",
    time: "Yesterday",
    read: true,
  },
];

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("All");

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "Unread") return !notification.read;
    if (filter === "Read") return notification.read;
    return true;
  });

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({ ...notification, read: true }))
    );
  };

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  };

  const getIcon = (type) => {
    switch (type) {
      case "token":
        return <Ticket size={20} />;
      case "queue":
        return <Clock size={20} />;
      case "announcement":
        return <Megaphone size={20} />;
      default:
        return <Info size={20} />;
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <button
          className="notification-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div>
          <p className="notification-eyebrow">QUEUEFLOW / ACTIVITY</p>
          <h1>Notifications</h1>
          <p className="notification-subtitle">
            Stay updated on your tokens, queues and campus services.
          </p>
        </div>

        <div className="notification-header-icon">
          <Bell size={25} />
          {unreadCount > 0 && <span>{unreadCount}</span>}
        </div>
      </div>

      <div className="notification-summary">
        <div>
          <span>All notifications</span>
          <strong>{notifications.length}</strong>
        </div>
        <div>
          <span>Unread</span>
          <strong>{unreadCount}</strong>
        </div>
      </div>

      <div className="notification-toolbar">
        <div className="notification-filters">
          {["All", "Unread", "Read"].map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          className="mark-all-button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={17} />
          Mark all as read
        </button>
      </div>

      <div className="notification-list">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-item ${
                !notification.read ? "unread" : ""
              }`}
            >
              <div className={`notification-type-icon ${notification.type}`}>
                {getIcon(notification.type)}
              </div>

              <div className="notification-content">
                <div className="notification-title-row">
                  <h3>{notification.title}</h3>
                  {!notification.read && (
                    <span className="unread-dot"></span>
                  )}
                </div>

                <p>{notification.message}</p>
                <span className="notification-time">{notification.time}</span>
              </div>

              <div className="notification-actions">
                {!notification.read && (
                  <button
                    title="Mark as read"
                    onClick={() => markAsRead(notification.id)}
                  >
                    <CheckCheck size={17} />
                  </button>
                )}
                <button
                  title="Delete notification"
                  onClick={() => deleteNotification(notification.id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="notification-empty">
            <Bell size={34} />
            <h3>No notifications found</h3>
            <p>You're all caught up in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
