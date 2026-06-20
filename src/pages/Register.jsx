import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import { Wallet, Mail, Lock, User, ArrowRight } from "lucide-react";

const Register = () => {
  const { signup, signInWithGoogle, currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pageStyle = isMobile ? { ...styles.page, minHeight: "100dvh", padding: "12px" } : styles.page;
  const containerStyle = isMobile ? { ...styles.container, background: "transparent", border: "none", boxShadow: "none", backdropFilter: "none", WebkitBackdropFilter: "none", overflow: "visible" } : styles.container;
  const formSideStyle = isMobile ? { ...styles.formSide, padding: "0px" } : styles.formSide;
  const cardStyle = isMobile ? {
    width: "min(92vw, 380px)",
    maxWidth: "380px",
    padding: "20px",
    borderRadius: "20px",
    margin: "0 auto",
    background: "var(--glass-bg)",
    border: "1px solid var(--glass-border)",
    boxShadow: "var(--card-shadow)",
  } : styles.card;
  const googleBtnStyle = isMobile ? {
    ...styles.googleBtn,
    minHeight: "48px",
    fontSize: "16px",
  } : styles.googleBtn;

  useEffect(() => {
    if (!authLoading && currentUser) {
      navigate("/", { replace: true });
    }
  }, [currentUser, authLoading, navigate]);

  // States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      return toast.error("Please fill in all fields.");
    }
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters long.");
    }
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match.");
    }

    setLoading(true);
    try {
      await signup(email, password, name);
      toast.success("Account created successfully!");
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Registration error:", err);
      toast.error(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      toast.success("Signed in with Google!");
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Google sign-in error:", err);
      toast.error(err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={pageStyle}>
      <div className="auth-container" style={containerStyle}>
        
        {/* Left Side: Beautiful Illustration */}
        {!isMobile && (
          <div className="auth-side auth-illustration" style={styles.illustrationSide}>
            <div style={styles.introHeader}>
              <div style={styles.logoBadge}>
                <Wallet size={24} color="#ffffff" />
              </div>
              <h2 style={styles.introTitle}>Vaultify</h2>
            </div>
            
            <div style={styles.svgWrapper}>
              <svg viewBox="0 0 500 400" width="100%" height="100%" style={styles.vectorSvg}>
                <defs>
                  <linearGradient id="circleGradReg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="cardGradReg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.15)" />
                    <stop offset="100%" stopColor="rgba(255, 255, 255, 0.02)" />
                  </linearGradient>
                </defs>

                {/* Glowing circles */}
                <circle cx="350" cy="200" r="100" fill="url(#circleGradReg)" filter="blur(30px)" opacity="0.6" />
                <circle cx="150" cy="180" r="80" fill="#7c3aed" filter="blur(35px)" opacity="0.4" />

                {/* Central Graphic: Analytics Dashboard Mock */}
                <rect x="100" y="100" width="300" height="180" rx="20" fill="url(#cardGradReg)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                
                {/* Pie Chart Representation */}
                <circle cx="170" cy="190" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="15" />
                <circle cx="170" cy="190" r="45" fill="none" stroke="var(--accent-purple)" strokeWidth="15" strokeDasharray="140 280" strokeDashoffset="0" />
                <circle cx="170" cy="190" r="45" fill="none" stroke="var(--accent-blue)" strokeWidth="15" strokeDasharray="70 280" strokeDashoffset="-140" />
                <circle cx="170" cy="190" r="45" fill="none" stroke="#ec4899" strokeWidth="15" strokeDasharray="70 280" strokeDashoffset="-210" />

                {/* Text labels mockup */}
                <rect x="250" y="140" width="110" height="15" rx="4" fill="rgba(255,255,255,0.15)" />
                <rect x="250" y="170" width="90" height="12" rx="3" fill="rgba(255,255,255,0.08)" />
                <rect x="250" y="195" width="70" height="12" rx="3" fill="rgba(255,255,255,0.08)" />
                <rect x="250" y="220" width="80" height="12" rx="3" fill="rgba(255,255,255,0.08)" />
              </svg>
            </div>

            <div style={styles.introFooter}>
              <h3 style={styles.footerTitle}>Join Vaultify Today</h3>
              <p style={styles.footerText}>Start managing your daily expenses, set budget alerts, and view smart breakdowns.</p>
            </div>
          </div>
        )}

        {/* Right Side: Form Card */}
        <div className="auth-side auth-form-side" style={formSideStyle}>
          <div className="auth-card glass-card animate-fade-in" style={cardStyle}>
            <div style={styles.cardHeader}>
              <h1 style={styles.title}>Get Started</h1>
              <p style={styles.subtitle}>Create a student account in seconds</p>
            </div>

            <form onSubmit={handleRegister} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name</label>
                <div style={styles.inputWrapper}>
                  <User size={18} style={styles.inputIcon} />
                  <input 
                    type="text" 
                    className="glass-input" 
                    placeholder="Alex Johnson" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <div style={styles.inputWrapper}>
                  <Mail size={18} style={styles.inputIcon} />
                  <input 
                    type="email" 
                    className="glass-input" 
                    placeholder="alex@university.edu" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Password (min. 6 chars)</label>
                <div style={styles.inputWrapper}>
                  <Lock size={18} style={styles.inputIcon} />
                  <input 
                    type="password" 
                    className="glass-input" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Confirm Password</label>
                <div style={styles.inputWrapper}>
                  <Lock size={18} style={styles.inputIcon} />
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
                style={styles.submitBtn}
                disabled={loading}
              >
                {loading ? "Creating Account..." : (
                  <>
                    Create Account <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div style={styles.divider}>
              <span style={styles.dividerLine} />
              <span style={styles.dividerText}>or</span>
              <span style={styles.dividerLine} />
            </div>

            <button
              type="button"
              style={googleBtnStyle}
              onClick={handleGoogleSignIn}
              disabled={loading}
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.083 36 24 36c-5.514 0-10-4.486-10-10s4.486-10 10-10c2.84 0 5.411 1.082 7.357 2.844l5.657-5.657C33.64 10.053 28.991 8 24 8 12.955 8 4 16.955 4 28s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c2.84 0 5.411 1.082 7.357 2.844l5.657-5.657C33.64 10.053 28.991 8 24 8 16.318 8 9.656 13.337 6.306 14.691z" />
                <path fill="#4CAF50" d="M24 48c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 39.091 26.715 40 24 40c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 43.556 16.227 48 24 48z" />
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 28c0-1.341-.138-2.65-.389-3.917z" />
              </svg>
              {loading ? "Processing..." : "Continue with Google"}
            </button>

            <div style={styles.switchPage}>
              <span>Already have an account? </span>
              <Link to="/login" style={styles.link}>Sign In</Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background: "var(--bg-app)",
  },
  container: {
    display: "flex",
    flexWrap: "wrap",
    width: "100%",
    maxWidth: "100%",
    background: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderRadius: "24px",
    border: "1px solid var(--glass-border)",
    overflow: "hidden",
    boxShadow: "0 24px 60px rgba(0,0,0,0.15)",
  },
  illustrationSide: {
    flex: 1,
    background: "radial-gradient(circle at top left, rgba(6, 182, 212, 0.15), transparent 60%), radial-gradient(circle at bottom right, rgba(124, 58, 237, 0.15), transparent 60%)",
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    borderRight: "1px solid var(--glass-border)",
  },
  introHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  logoBadge: {
    background: "var(--bg-gradient-primary)",
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  introTitle: {
    fontSize: "1.35rem",
    fontWeight: "800",
    color: "var(--text-primary)",
  },
  svgWrapper: {
    minHeight: "220px",
    height: "auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  vectorSvg: {
    maxWidth: "360px",
  },
  introFooter: {
    textAlign: "center",
  },
  footerTitle: {
    fontSize: "1.2rem",
    fontWeight: "700",
    marginBottom: "10px",
    color: "var(--text-primary)",
  },
  footerText: {
    fontSize: "0.85rem",
    color: "var(--text-secondary)",
    lineHeight: "1.5",
  },
  formSide: {
    flex: 1,
    padding: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "24px",
    border: "none",
    background: "rgba(255, 255, 255, 0.08)",
    boxShadow: "none",
  },
  cardHeader: {
    marginBottom: "24px",
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    marginBottom: "6px",
  },
  subtitle: {
    fontSize: "0.85rem",
    color: "var(--text-secondary)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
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
  submitBtn: {
    marginTop: "12px",
    width: "100%",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginTop: "18px",
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    background: "var(--glass-border)",
  },
  dividerText: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    fontWeight: "600",
  },
  googleBtn: {
    marginTop: "14px",
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    padding: "12px 24px",
    fontWeight: "600",
    fontSize: "0.95rem",
    borderRadius: "var(--border-radius-md)",
    border: "1px solid #dadce0",
    cursor: "pointer",
    color: "#3c4043",
    background: "#ffffff",
    boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
    fontFamily: "var(--font-heading)",
    transition: "all 0.2s ease",
  },
  switchPage: {
    marginTop: "24px",
    textAlign: "center",
    fontSize: "0.85rem",
    color: "var(--text-secondary)",
  },
  link: {
    color: "var(--accent-purple)",
    fontWeight: "700",
    textDecoration: "none",
  },
};

export default Register;
