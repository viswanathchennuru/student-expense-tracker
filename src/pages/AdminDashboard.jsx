import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import { Users } from "lucide-react";

const AdminDashboard = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersQuery = query(
          collection(db, "users"),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(usersQuery);
        const userList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(userList);
      } catch (err) {
        console.error("Failed to fetch admin users:", err);
        setError("Unable to load users at this time.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return "-";
    return new Date(timestamp.toDate()).toLocaleString();
  };

  return (
    <div className="animate-fade-in" style={styles.container}>
      <div style={styles.header}>
        <div>
          <p style={styles.sectionLabel}>Admin Dashboard</p>
          <h1 style={styles.title}>User Management</h1>
          <p style={styles.subtitle}>
            Welcome back, {currentUser?.displayName || currentUser?.email}. View registered users and last login activity.
          </p>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <Users size={22} />
          </div>
          <div>
            <p style={styles.statLabel}>Total Users</p>
            <h2 style={styles.statValue}>{users.length}</h2>
          </div>
        </div>
      </div>

      <div className="glass-card" style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <div>
            <p style={styles.tableTitle}>Registered Users</p>
            <p style={styles.tableSubtitle}>Latest signups and provider details.</p>
          </div>
        </div>

        {loading ? (
          <p style={styles.statusText}>Loading user records...</p>
        ) : error ? (
          <p style={styles.statusText}>{error}</p>
        ) : (
          <div className="table-wrapper">
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Provider</th>
                  <th style={styles.th}>Created Date</th>
                  <th style={styles.th}>Last Login</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.uid} style={styles.tr}>
                    <td style={styles.td}>{user.displayName || "—"}</td>
                    <td style={styles.td}>{user.email || "—"}</td>
                    <td style={styles.td}>{user.provider === "google" ? "Google" : "Password"}</td>
                    <td style={styles.td}>{formatDate(user.createdAt)}</td>
                    <td style={styles.td}>{formatDate(user.lastLogin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "20px",
    alignItems: "flex-start",
  },
  sectionLabel: {
    margin: 0,
    color: "var(--accent-blue)",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.15em",
    fontSize: "0.75rem",
  },
  title: {
    margin: "8px 0 0",
    fontSize: "2.1rem",
    fontWeight: 900,
    color: "var(--text-primary)",
  },
  subtitle: {
    margin: "8px 0 0",
    color: "var(--text-secondary)",
    maxWidth: "680px",
    lineHeight: "1.75",
  },
  statCard: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid var(--glass-border)",
    borderRadius: "24px",
    padding: "24px",
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  statIcon: {
    width: "48px",
    height: "48px",
    display: "grid",
    placeItems: "center",
    background: "rgba(124, 58, 237, 0.14)",
    borderRadius: "16px",
    color: "var(--accent-purple)",
  },
  statLabel: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "0.85rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  statValue: {
    margin: "6px 0 0",
    fontSize: "2rem",
    fontWeight: 900,
    color: "var(--text-primary)",
  },
  tableCard: {
    padding: "24px",
    borderRadius: "28px",
    border: "1px solid var(--glass-border)",
    background: "var(--glass-bg)",
  },
  tableHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  tableTitle: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "var(--text-primary)",
  },
  tableSubtitle: {
    margin: "8px 0 0",
    color: "var(--text-secondary)",
    lineHeight: "1.6",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: "16px 18px",
    color: "var(--text-secondary)",
    fontSize: "0.85rem",
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  tr: {
    transition: "background 0.2s ease",
  },
  td: {
    padding: "18px",
    color: "var(--text-primary)",
    fontSize: "0.95rem",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  },
  statusText: {
    color: "var(--text-secondary)",
    padding: "24px",
  },
};

export default AdminDashboard;
