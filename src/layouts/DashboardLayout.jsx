import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import Sidebar from "../components/Sidebar";
import NotificationBell from "../components/NotificationBell";

const DashboardLayout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="layout-container">
      <Sidebar />
      <div className="dashboard-page">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-header-label">Signed in as</p>
            <h2 className="dashboard-header-user">{currentUser?.displayName || currentUser?.email || "Student"}</h2>
          </div>
          <div className="dashboard-header-actions">
            <NotificationBell />
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
