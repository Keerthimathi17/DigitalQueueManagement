
import { useEffect, useState } from "react";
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
  Users,
  Settings,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const roleTitles = {
  student: "Stay updated on your tokens, queues and campus services.",
  staff: "Stay updated on department requests and service activity.",
  admin: "Monitor campus queues, accounts and system activity.",
};

const Notifications = () => {
  const navigate = useNavigate();

  const activeRole = (
    localStorage.getItem("queueflowRole") || "student"
  ).toLowerCase();

  const [notifications, setNotifications] = useState([]);
  const [loadError, setLoadError] = useState("");

  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const request = activeRole === "admin"
      ? apiRequest("/admin/dashboard").then((data) => data.recentTokens || [])
      : apiRequest(activeRole === "staff" ? "/tokens" : "/tokens/my");
    request.then((tokens) => {
      const saved = (() => {
        try {
          return JSON.parse(localStorage.getItem(`queueflowNotifications_${activeRole}`) || "[]");
        } catch {
          return [];
        }
      })();
      const savedById = new Map(saved.map((entry) => [entry.id, entry]));
      setNotifications(tokens.slice(0, 50).map((token) => ({
        id: token._id,
        type: token.status === "Waiting" ? "queue" : "token",
        title: `Token ${token.tokenNumber} is ${token.status.toLowerCase()}`,
        message: `${token.department} · ${token.service?.name || "Service"}`,
        time: new Date(token.updatedAt || token.createdAt).toLocaleString(),
        read: Boolean(savedById.get(token._id)?.read)
      })));
    }).catch((error) => setLoadError(error.message));
  }, [activeRole]);

  const updateNotifications = (updated) => {
    setNotifications(updated);

    localStorage.setItem(
      `queueflowNotifications_${activeRole}`,
      JSON.stringify(updated)
    );
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "Unread") return !notification.read;
    if (filter === "Read") return notification.read;
    return true;
  });

  const markAllAsRead = () => {
    const updated = notifications.map((notification) => ({
      ...notification,
      read: true,
    }));

    updateNotifications(updated);
  };

  const markAsRead = (id) => {
    const updated = notifications.map((notification) =>
      notification.id === id
        ? { ...notification, read: true }
        : notification
    );

    updateNotifications(updated);
  };

  const deleteNotification = (id) => {
    const updated = notifications.filter(
      (notification) => notification.id !== id
    );

    updateNotifications(updated);
  };

  const getIcon = (type) => {
    switch (type) {
      case "token":
        return <Ticket size={20} />;
      case "queue":
        return <Clock size={20} />;
      case "announcement":
        return <Megaphone size={20} />;
      case "users":
        return <Users size={20} />;
      case "staff":
        return <Settings size={20} />;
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
          <h1>Recent token activity</h1>
          <p className="notification-subtitle">
            {roleTitles[activeRole] || roleTitles.student}
          </p>
        </div>
        {loadError && <p role="alert">{loadError}</p>}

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
              <div
                className={`notification-type-icon ${notification.type}`}
              >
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

                <span className="notification-time">
                  {notification.time}
                </span>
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
            <p>{loadError || "New token activity will appear here."}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
