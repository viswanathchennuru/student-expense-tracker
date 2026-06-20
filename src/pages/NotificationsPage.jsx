import { useState } from "react";
import { useNotifications } from "../context/NotificationContext";
import { Bell, Check, Trash2, CheckSquare, Trash } from "lucide-react";

const NotificationsPage = () => {
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    loading
  } = useNotifications();

  const [filter, setFilter] = useState("all"); // 'all', 'unread', 'warning', 'danger'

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

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === "unread") return !notif.isRead;
    if (filter === "warning") return notif.type === "warning";
    if (filter === "danger") return notif.type === "danger";
    return true; // 'all'
  });

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to delete all notifications? This cannot be undone.")) {
      clearAllNotifications();
    }
  };

  return (
    <div className="animate-fade-in" style={styles.page}>
      {/* Title Header */}
      <div style={styles.header} className="notifications-page-header">
        <div>
          <h1 style={styles.pageTitle}>Notification History</h1>
          <p style={styles.pageSubtitle}>Review and manage your budget alerts and activity log.</p>
        </div>
        
        {/* Bulk Actions */}
        <div style={styles.headerActions} className="notifications-page-actions">
          {notifications.some(n => !n.isRead) && (
            <button className="btn btn-outline" style={styles.bulkBtn} onClick={markAllAsRead}>
              <CheckSquare size={16} /> Mark All as Read
            </button>
          )}
          {notifications.length > 0 && (
            <button className="btn btn-outline" style={{ ...styles.bulkBtn, color: "var(--accent-red)", borderColor: "rgba(239, 68, 68, 0.2)" }} onClick={handleClearAll}>
              <Trash size={16} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Filters and Logs */}
      <div className="notifications-grid" style={styles.mainGrid}>
        
        {/* Filter Navigation Sidebar */}
        <div className="glass-card notifications-filter-card" style={styles.filterCard}>
          <h3 style={styles.filterTitle}>Filters</h3>
          <div style={styles.filterList}>
            {[
              { id: "all", label: "All Notifications", count: notifications.length },
              { id: "unread", label: "Unread", count: notifications.filter(n => !n.isRead).length },
              { id: "warning", label: "Budget Warnings", count: notifications.filter(n => n.type === "warning").length },
              { id: "danger", label: "Exceeded Limit Alerts", count: notifications.filter(n => n.type === "danger").length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                style={{
                  ...styles.filterBtn,
                  background: filter === tab.id ? "var(--bg-gradient-primary)" : "transparent",
                  color: filter === tab.id ? "#ffffff" : "var(--text-secondary)"
                }}
              >
                <span>{tab.label}</span>
                <span style={{
                  ...styles.filterCount,
                  background: filter === tab.id ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.06)",
                  color: filter === tab.id ? "#ffffff" : "var(--text-primary)"
                }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Notifications Historical Log List */}
        <div className="glass-card notifications-logs-card" style={styles.logsCard}>
          {loading ? (
            <div style={styles.emptyState}>
              <p>Loading notification logs...</p>
            </div>
          ) : filteredNotifications.length > 0 ? (
            <div style={styles.logList}>
              {filteredNotifications.map((notif) => {
                const badgeStyle = getNotificationStyles(notif.type);
                return (
                  <div
                    className="notification-history-item"
                    key={notif.id}
                    style={{
                      ...styles.logItem,
                      borderLeft: `4px solid ${badgeStyle.color}`,
                      background: notif.isRead ? "transparent" : "rgba(255, 255, 255, 0.01)"
                    }}
                  >
                    {/* Icon */}
                    <div style={{ ...styles.logIcon, background: badgeStyle.bg, color: badgeStyle.color }}>
                      {badgeStyle.icon}
                    </div>

                    {/* Content */}
                    <div style={styles.logContent} className="notification-history-content">
                      <div style={styles.logHeader} className="notification-history-header">
                        <h4 style={{ ...styles.logTitle, fontWeight: notif.isRead ? "600" : "800" }}>
                          {notif.title}
                          {!notif.isRead && (
                            <span style={styles.unreadDot} />
                          )}
                        </h4>
                        <span style={styles.logTime}>{formatTimeAgo(notif.createdAt)}</span>
                      </div>
                      <p style={styles.logMessage}>{notif.message}</p>
                    </div>

                    {/* Actions */}
                    <div style={styles.logActions} className="notification-history-actions">
                      {!notif.isRead && (
                        <button
                          style={styles.actionBtn}
                          onClick={() => markAsRead(notif.id)}
                          title="Mark as Read"
                        >
                          <Check size={18} color="var(--accent-green)" />
                        </button>
                      )}
                      <button
                        style={styles.actionBtn}
                        onClick={() => deleteNotification(notif.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} color="var(--text-muted)" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={styles.emptyState}>
              <Bell size={48} color="var(--text-muted)" />
              <h3 style={{ marginTop: "16px", color: "var(--text-primary)", fontSize: "1.1rem" }}>No Notifications Found</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "4px" }}>
                There are no notification logs matching the "{filter}" filter.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

const styles = {
  page: {
    padding: "8px 0"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
    flexWrap: "wrap",
    gap: "16px"
  },
  pageTitle: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    fontFamily: "var(--font-heading)"
  },
  pageSubtitle: {
    fontSize: "0.95rem",
    color: "var(--text-secondary)",
    marginTop: "4px"
  },
  headerActions: {
    display: "flex",
    gap: "12px"
  },
  bulkBtn: {
    padding: "10px 16px",
    fontSize: "0.85rem",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer"
  },
  mainGrid: {
    display: "grid",
    gap: "24px",
    alignItems: "flex-start",
    width: "100%"
  },
  filterCard: {
    padding: "20px"
  },
  filterTitle: {
    fontSize: "1.05rem",
    fontWeight: "700",
    color: "var(--text-primary)",
    marginBottom: "16px"
  },
  filterList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  filterBtn: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "none",
    fontSize: "0.9rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all var(--transition-speed) ease",
    textAlign: "left"
  },
  filterCount: {
    fontSize: "0.75rem",
    fontWeight: "700",
    padding: "2px 8px",
    borderRadius: "20px"
  },
  logsCard: {
    minHeight: "0",
    padding: "8px 0"
  },
  logList: {
    display: "flex",
    flexDirection: "column"
  },
  logItem: {
    display: "flex",
    alignItems: "center",
    padding: "20px 24px",
    gap: "18px",
    borderBottom: "1px solid var(--glass-border)",
    transition: "background var(--transition-speed) ease",
    ":hover": {
      background: "rgba(255,255,255,0.02)"
    }
  },
  logIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.2rem",
    flexShrink: 0
  },
  logContent: {
    flex: 1,
    minWidth: 0
  },
  logHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
    gap: "12px"
  },
  logTitle: {
    fontSize: "0.95rem",
    color: "var(--text-primary)",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  unreadDot: {
    width: "8px",
    height: "8px",
    background: "var(--accent-purple)",
    borderRadius: "50%",
    display: "inline-block"
  },
  logTime: {
    fontSize: "0.75rem",
    color: "var(--text-muted)"
  },
  logMessage: {
    fontSize: "0.85rem",
    color: "var(--text-secondary)",
    lineHeight: "1.5"
  },
  logActions: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    flexShrink: 0
  },
  actionBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "6px",
    borderRadius: "6px",
    transition: "background var(--transition-speed) ease",
    ":hover": {
      background: "rgba(255,255,255,0.06)"
    }
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "80px 24px",
    textAlign: "center"
  }
};

export default NotificationsPage;
