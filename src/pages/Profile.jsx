import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import { auth } from "../firebase/firebase";
import { updatePassword } from "firebase/auth";
import Avatar from "../components/Avatar";
import { 
  User, 
  Key, 
  LogOut, 
  Shield, 
  Camera,
  CheckCircle
} from "lucide-react";

const Profile = () => {
  const { currentUser, updateUserProfile, logout, isFirebaseReady } = useAuth();
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Form states
  const [displayName, setDisplayName] = useState(currentUser?.displayName || "");
  const [avatarSeed, setAvatarSeed] = useState(currentUser?.displayName || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Loading states
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!displayName) {
      return toast.error("Display Name cannot be empty.");
    }

    setProfileLoading(true);
    try {
      const generatedAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${avatarSeed || displayName}`;
      await updateUserProfile(displayName, generatedAvatar);
      toast.success("Profile details updated!");
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      return toast.error("Please fill in both password fields.");
    }
    if (newPassword.length < 6) {
      return toast.error("Password must be at least 6 characters.");
    }
    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match.");
    }

    setPasswordLoading(true);
    try {
      const userObj = auth.currentUser;
      if (!userObj) {
        throw new Error("No active user instance.");
      }
      await updatePassword(userObj, newPassword);
      toast.success("Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.message || "Failed to change password. Re-login may be required.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to log out?")) {
      try {
        await logout();
        toast.success("Logged out safely.");
        navigate("/login", { replace: true });
      } catch (err) {
        console.error("Logout error:", err);
        toast.error("Logout failed.");
      }
    }
  };

  return (
    <div className="animate-fade-in" style={styles.container}>
      
      {/* Page Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Account Profile</h1>
        <p style={styles.subtitle}>Manage your student profile preferences and password options.</p>
      </div>

      <div className="profile-grid" style={styles.grid}>
        
        {/* Left Side: Avatar Card */}
        <div className="glass-card" style={styles.avatarCard}>
          <div style={styles.avatarWrapper}>
            <Avatar 
              photoURL={currentUser?.photoURL}
              displayName={currentUser?.displayName}
              size="100px"
            />
            <div style={styles.editIcon}>
              <Camera size={16} color="#ffffff" />
            </div>
          </div>

          <h2 style={styles.profileName}>{currentUser?.displayName}</h2>
          <p style={styles.profileEmail}>{currentUser?.email}</p>

          <div style={styles.statusSection}>
            <div style={styles.statusRow}>
              <Shield size={16} color="var(--accent-purple)" />
              <span style={styles.statusText}>
                Auth Type: <strong>{isFirebaseReady ? "Firebase" : "Not Configured"}</strong>
              </span>
            </div>
            
            <div style={styles.statusRow}>
              <CheckCircle size={16} color="var(--accent-green)" />
              <span style={styles.statusText}>
                Status: <strong style={{ color: "var(--accent-green)" }}>Active</strong>
              </span>
            </div>
          </div>

          <button className="btn btn-danger" style={{ width: "100%", marginTop: "20px" }} onClick={handleLogout}>
            <LogOut size={18} /> Logout Session
          </button>
        </div>

        {/* Right Side: Form Card */}
        <div style={styles.formColumn}>
          
          {/* General Information Card */}
          <div className="glass-card">
            <h3 style={styles.cardTitle}>General Info</h3>
            <p style={styles.cardSub}>Update name and profile seed.</p>
            
            <form onSubmit={handleUpdateProfile} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Display Name</label>
                <div style={styles.inputWrapper}>
                  <User size={18} style={styles.inputIcon} />
                  <input 
                    type="text" 
                    className="glass-input" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Avatar Custom Seed (Optional)</label>
                <div style={styles.inputWrapper}>
                  <Camera size={18} style={styles.inputIcon} />
                  <input 
                    type="text" 
                    className="glass-input" 
                    placeholder="Enter seed to change avatar initials"
                    value={avatarSeed}
                    onChange={(e) => setAvatarSeed(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ alignSelf: isMobile ? "stretch" : "flex-start" }}
                disabled={profileLoading}
              >
                {profileLoading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="glass-card">
            <h3 style={styles.cardTitle}>Security Vault</h3>
            <p style={styles.cardSub}>Change password credentials.</p>
            
            <form onSubmit={handleChangePassword} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>New Password (min 6 chars)</label>
                <div style={styles.inputWrapper}>
                  <Key size={18} style={styles.inputIcon} />
                  <input 
                    type="password" 
                    className="glass-input" 
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Confirm New Password</label>
                <div style={styles.inputWrapper}>
                  <Key size={18} style={styles.inputIcon} />
                  <input 
                    type="password" 
                    className="glass-input" 
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ alignSelf: isMobile ? "stretch" : "flex-start" }}
                disabled={passwordLoading}
              >
                {passwordLoading ? "Updating..." : "Change Password"}
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};

const styles = {
  container: {
    width: "100%",
    maxWidth: "100%",
    margin: "0 auto",
  },
  header: {
    marginBottom: "32px",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    fontFamily: "var(--font-heading)",
  },
  subtitle: {
    fontSize: "0.95rem",
    color: "var(--text-secondary)",
    marginTop: "4px",
  },
  grid: {
    display: "grid",
    gap: "24px",
    alignItems: "start",
  },
  avatarCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    padding: "32px 24px",
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: "20px",
  },
  largeAvatar: {
    width: "100%",
    maxWidth: "100px",
    aspectRatio: "1 / 1",
    borderRadius: "50%",
    border: "4px solid var(--accent-purple)",
    objectFit: "cover",
  },
  editIcon: {
    position: "absolute",
    bottom: "2px",
    right: "2px",
    background: "var(--bg-gradient-primary)",
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    cursor: "pointer",
  },
  profileName: {
    fontSize: "1.35rem",
    fontWeight: "700",
    color: "var(--text-primary)",
    marginBottom: "6px",
  },
  profileEmail: {
    fontSize: "0.85rem",
    color: "var(--text-muted)",
    marginBottom: "24px",
  },
  statusSection: {
    width: "100%",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "12px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    border: "1px solid var(--glass-border)",
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  statusText: {
    fontSize: "0.8rem",
    color: "var(--text-secondary)",
  },
  formColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  cardTitle: {
    fontSize: "1.2rem",
    fontWeight: "700",
    color: "var(--text-primary)",
  },
  cardSub: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    marginBottom: "20px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-secondary)",
  },
  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "14px",
    color: "var(--text-muted)",
  },
};

export default Profile;
