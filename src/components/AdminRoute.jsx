import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingScreen from "./LoadingScreen";

const ADMIN_EMAIL = "viswanathchennuru984@gmail.com";

const AdminRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.email !== ADMIN_EMAIL) {
    return <Navigate to="/" replace state={{ accessDenied: true }} />;
  }

  return children;
};

export default AdminRoute;
