const LoadingScreen = () => {
  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.spinner}></div>
        <h2 style={styles.title}>Loading Vault...</h2>
        <p style={styles.text}>Fetching your financial overview</p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "40px",
    maxWidth: "320px",
    textAlign: "center",
  },
  spinner: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    border: "3px solid rgba(124, 58, 237, 0.1)",
    borderTopColor: "var(--accent-purple)",
    animation: "spin 1s linear infinite",
    marginBottom: "20px",
  },
  title: {
    fontSize: "1.25rem",
    marginBottom: "8px",
    color: "var(--text-primary)",
  },
  text: {
    fontSize: "0.85rem",
    color: "var(--text-muted)",
  },
};

export default LoadingScreen;
