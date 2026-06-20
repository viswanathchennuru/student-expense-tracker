import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { toast } from "react-hot-toast";
import Avatar from "./Avatar";
import { 
  LayoutDashboard, 
  Receipt, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  Wallet,
  Award,
  Bell
} from "lucide-react";

const ADMIN_EMAIL = "viswanathchennuru984@gmail.com";

const Sidebar = () => {
  const { currentUser, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Expenses", path: "/expenses", icon: Receipt },
    { name: "Notifications", path: "/notifications", icon: Bell },
    { name: "Profile", path: "/profile", icon: User },
    ...(currentUser?.email === ADMIN_EMAIL
      ? [{ name: "Admin Dashboard", path: "/admin", icon: Award }]
      : []),
  ];

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to log out?")) {
      try {
        await logout();
        toast.success("Logged out successfully.");
        navigate("/login", { replace: true });
      } catch (err) {
        console.error("Logout failed:", err);
      }
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Mobile Top Navbar */}
      <div className="mobile-header" style={styles.mobileHeader}>
        <div style={styles.brand}>
          <Wallet size={24} color="var(--accent-purple)" />
          <span style={styles.brandText}>Vaultify</span>
        </div>
        <button style={styles.menuBtn} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Container */}
      <div className={`sidebar-wrapper ${isOpen ? "open" : ""}`} style={styles.sidebar}>
        {/* Logo Section */}
        <div style={styles.logoSection}>
          <div style={styles.logoIconBg}>
            <Wallet size={28} color="#ffffff" />
          </div>
          <span style={styles.logoText}>Vaultify</span>
        </div>

        {/* User Card */}
        {currentUser && (
          <div style={styles.userCard}>
            <Avatar 
              photoURL={currentUser.photoURL}
              displayName={currentUser.displayName}
              size="40px"
            />
            <div style={styles.userInfo}>
              <h4 style={styles.userName}>{currentUser.displayName}</h4>
              <p style={styles.userEmail}>{currentUser.email}</p>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav style={styles.nav}>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                style={{
                  ...styles.navLink,
                  background: active ? "var(--bg-gradient-primary)" : "transparent",
                  color: active ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                <Icon size={20} style={{ marginRight: "12px" }} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div style={styles.bottomSection}>
          {/* Theme Switcher Button */}
          <button 
            style={styles.actionButton} 
            onClick={toggleTheme}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? (
              <>
                <Sun size={20} color="var(--accent-orange)" />
                <span style={styles.actionText}>Light Mode</span>
              </>
            ) : (
              <>
                <Moon size={20} color="var(--accent-purple)" />
                <span style={styles.actionText}>Dark Mode</span>
              </>
            )}
          </button>

          {/* Logout Button */}
          <button style={{ ...styles.actionButton, color: "var(--accent-red)" }} onClick={handleLogout}>
            <LogOut size={20} />
            <span style={styles.actionText}>Log Out</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="sidebar-overlay" style={styles.overlay} onClick={() => setIsOpen(false)}></div>
      )}
    </>
  );
};

const styles = {
  sidebar: {
    position: "fixed",
    top: 0,
    bottom: 0,
    left: 0,
    width: "var(--sidebar-width)",
    background: "var(--glass-bg)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderRight: "1px solid var(--glass-border)",
    display: "flex",
    flexDirection: "column",
    padding: "24px",
    zIndex: 100,
    transition: "transform var(--transition-speed) ease",
  },
  logoSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "32px",
    paddingLeft: "8px",
  },
  logoIconBg: {
    background: "var(--bg-gradient-primary)",
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)",
  },
  logoText: {
    fontSize: "1.4rem",
    fontWeight: "800",
    fontFamily: "var(--font-heading)",
    background: "var(--bg-gradient-primary)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  userCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    background: "rgba(255, 255, 255, 0.04)",
    borderRadius: "14px",
    border: "1px solid var(--glass-border)",
    marginBottom: "32px",
  },
  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    border: "2px solid var(--accent-purple)",
    objectFit: "cover",
  },
  userInfo: {
    overflow: "hidden",
  },
  userName: {
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "var(--text-primary)",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    overflow: "hidden",
  },
  userEmail: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    overflow: "hidden",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    flex: 1,
  },
  navLink: {
    display: "flex",
    alignItems: "center",
    padding: "12px 16px",
    borderRadius: "12px",
    textDecoration: "none",
    fontWeight: "600",
    fontSize: "0.95rem",
    fontFamily: "var(--font-heading)",
    transition: "all var(--transition-speed) ease",
  },
  bottomSection: {
    borderTop: "1px solid var(--glass-border)",
    paddingTop: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  actionButton: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    width: "100%",
    padding: "12px 16px",
    background: "transparent",
    border: "none",
    borderRadius: "12px",
    color: "var(--text-secondary)",
    fontSize: "0.95rem",
    fontWeight: "600",
    fontFamily: "var(--font-heading)",
    cursor: "pointer",
    textAlign: "left",
    transition: "all var(--transition-speed) ease",
  },
  actionText: {
    display: "inline-block",
  },
  mobileHeader: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    height: "64px",
    background: "var(--glass-bg)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderBottom: "1px solid var(--glass-border)",
    padding: "0 20px",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 90,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  brandText: {
    fontSize: "1.2rem",
    fontWeight: "800",
    fontFamily: "var(--font-heading)",
    color: "var(--text-primary)",
  },
  menuBtn: {
    background: "transparent",
    border: "none",
    color: "var(--text-primary)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.4)",
    zIndex: 95,
  },
};

export default Sidebar;
