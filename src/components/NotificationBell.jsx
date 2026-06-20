import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";
import { Bell, Check, Trash2, ShieldAlert } from "lucide-react";

const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    console.log("[NotificationBell] notifications state updated", {
      notifications,
      unreadCount
    });
  }, [notifications, unreadCount]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return "Just now";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getNotificationStyles = (type) => {
    switch (type) {
      case "danger":
        return {
          icon: "⚠️",
          color: "var(--accent-red)",
          bg: "rgba(239, 68, 68, 0.1)"
        };
      case "warning":
        return {
          icon: "💰",
          color: "var(--accent-orange)",
          bg: "rgba(245, 158, 11, 0.1)"
        };
      case "success":
        return {
          icon: "📝",
          color: "var(--accent-green)",
          bg: "rgba(16, 185, 129, 0.1)"
        };
      default:
        return {
          icon: "🔔",
          color: "var(--accent-purple)",
          bg: "rgba(124, 58, 237, 0.1)"
        };
    }
  };

  const latestNotifications = notifications.slice(0, 5);

  useEffect(() => {
    if (unreadCount > 0) {
      console.log("[NotificationBell] Bell count reflects unread notifications", unreadCount);
    }
  }, [unreadCount]);

  return (
    <div style={styles.container} ref={dropdownRef}>
      {/* Bell Trigger Icon */}
      <button
        type="button"
        className="notification-bell-button"
        style={styles.bellBtn}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <Bell size={20} color="var(--text-secondary)" />
        {unreadCount > 0 && (
          <span style={styles.badge}>{unreadCount}</span>
        )}
      </button>

      {/* Glassmorphic Dropdown Panel */}
      {isOpen && (
        <div className="notification-panel-overlay" onClick={() => setIsOpen(false)}>
          <div
            style={styles.dropdown}
            className="glass-card notification-panel animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
            onClick={(event) => event.stopPropagation()}
          >
          {/* Header */}
          <div style={styles.header}>
            <span style={styles.title}>Notifications</span>
            {unreadCount > 0 && (
              <button style={styles.actionBtn} onClick={markAllAsRead}>
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div style={styles.list} className="notification-panel-list">
            {latestNotifications.length > 0 ? (
              latestNotifications.map((notif) => {
                const itemStyles = getNotificationStyles(notif.type);
                return (
                  <div
                    key={notif.id}
                    style={{
                      ...styles.item,
                      background: notif.isRead ? "transparent" : "rgba(255, 255, 255, 0.02)"
                    }}
                  >
                    {/* Visual Indicator Icon */}
                    <div
                      style={{
                        ...styles.itemIcon,
                        background: itemStyles.bg,
                        color: itemStyles.color
                      }}
                    >
                      {itemStyles.icon}
                    </div>

                    {/* Content */}
                    <div style={styles.itemContent}>
                      <div style={styles.itemHeader}>
                        <span style={styles.itemTitle}>{notif.title}</span>
                        <span style={styles.itemTime}>{formatTimeAgo(notif.createdAt)}</span>
                      </div>
                      <p style={styles.itemMessage}>{notif.message}</p>
                    </div>

                    {/* Quick Action Triggers */}
                    <div style={styles.itemActions}>
                      {!notif.isRead && (
                        <button
                          style={styles.itemActionBtn}
                          onClick={() => markAsRead(notif.id)}
                          title="Mark as Read"
                        >
                          <Check size={14} color="var(--accent-green)" />
                        </button>
                      )}
                      <button
                        style={styles.itemActionBtn}
                        onClick={() => deleteNotification(notif.id)}
                        title="Delete"
                      >
                        <Trash2 size={12} color="var(--text-muted)" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={styles.emptyState}>
                <ShieldAlert size={28} color="var(--text-muted)" />
                <p style={{ marginTop: "10px", fontSize: "0.85rem" }}>All caught up!</p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div style={styles.footer}>
            <button
              style={styles.viewAllBtn}
              onClick={() => {
                setIsOpen(false);
                navigate("/notifications");
              }}
            >
              View All History &rarr;
            </button>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: "relative",
  },
  bellBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    padding: "8px",
    borderRadius: "10px",
    transition: "background var(--transition-speed) ease",
    ":hover": {
      background: "rgba(255,255,255,0.05)"
    }
  },
  badge: {
    position: "absolute",
    top: "2px",
    right: "2px",
    background: "var(--accent-red)",
    color: "#ffffff",
    fontSize: "0.65rem",
    fontWeight: "800",
    borderRadius: "50%",
    minWidth: "16px",
    height: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 4px",
    boxShadow: "0 0 0 2px var(--bg-app)"
  },
  dropdown: {
    position: "absolute",
    top: "48px",
    right: 0,
    width: "360px",
    maxWidth: "calc(100vw - 32px)",
    maxHeight: "480px",
    borderRadius: "16px",
    overflow: "hidden",
    zIndex: 1000,
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 18px",
    borderBottom: "1px solid var(--glass-border)"
  },
  title: {
    fontWeight: "700",
    fontSize: "0.95rem",
    color: "var(--text-primary)"
  },
  actionBtn: {
    background: "transparent",
    border: "none",
    color: "var(--accent-purple)",
    fontSize: "0.8rem",
    fontWeight: "600",
    cursor: "pointer"
  },
  list: {
    flex: 1,
    overflowY: "auto",
    maxHeight: "340px",
    padding: "6px 0"
  },
  item: {
    display: "flex",
    padding: "12px 18px",
    gap: "12px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.03)",
    transition: "background var(--transition-speed) ease",
    alignItems: "flex-start",
    ":hover": {
      background: "rgba(255,255,255,0.03)"
    }
  },
  itemIcon: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.95rem",
    flexShrink: 0
  },
  itemContent: {
    flex: 1,
    minWidth: 0
  },
  itemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
    gap: "8px"
  },
  itemTitle: {
    fontWeight: "700",
    fontSize: "0.85rem",
    color: "var(--text-primary)",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    overflow: "hidden"
  },
  itemTime: {
    fontSize: "0.7rem",
    color: "var(--text-muted)",
    flexShrink: 0
  },
  itemMessage: {
    fontSize: "0.8rem",
    color: "var(--text-secondary)",
    lineHeight: "1.4",
    wordBreak: "break-word"
  },
  itemActions: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    opacity: 0.8,
    alignSelf: "center"
  },
  itemActionBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "4px",
    borderRadius: "4px",
    ":hover": {
      background: "rgba(255,255,255,0.05)"
    }
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    color: "var(--text-muted)"
  },
  footer: {
    padding: "10px 14px",
    borderTop: "1px solid var(--glass-border)",
    display: "flex",
    justifyContent: "center"
  },
  viewAllBtn: {
    background: "transparent",
    border: "none",
    color: "var(--accent-purple)",
    fontSize: "0.85rem",
    fontWeight: "700",
    cursor: "pointer",
    width: "100%",
    textAlign: "center",
    padding: "6px"
  }
};

export default NotificationBell;
