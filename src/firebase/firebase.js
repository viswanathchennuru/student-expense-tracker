import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const ENV_KEYS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
];

const maskValue = (value) => {
  if (!value) return "MISSING";
  if (value.length <= 10) return `${value.slice(0, 3)}...`;
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
};

const isPlaceholderValue = (value) => {
  if (!value) return true;
  const cleaned = value.trim();
  return (
    cleaned === "" ||
    cleaned.startsWith("YOUR_") ||
    cleaned.toLowerCase().includes("placeholder") ||
    cleaned.toLowerCase().includes("example")
  );
};

const loadedEnv = ENV_KEYS.reduce((acc, key) => {
  acc[key] = import.meta.env[key];
  return acc;
}, {});

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const missingEnvVars = ENV_KEYS.filter((key) => !loadedEnv[key]);
const placeholderEnvVars = ENV_KEYS.filter((key) => isPlaceholderValue(loadedEnv[key]));

const isConfigValid =
  missingEnvVars.length === 0 && placeholderEnvVars.length === 0;

console.group("[Firebase] Configuration Debug");
console.log("Loaded environment variables:");
ENV_KEYS.forEach((key) => {
  const value = loadedEnv[key];
  console.log(`  ${key}:`, value ? maskValue(value) : "MISSING");
});
console.log("Resolved Firebase config:");
console.log("  apiKey:", maskValue(firebaseConfig.apiKey));
console.log("  authDomain:", firebaseConfig.authDomain || "MISSING");
console.log("  projectId:", firebaseConfig.projectId || "MISSING");
console.log("  storageBucket:", firebaseConfig.storageBucket || "MISSING");
console.log("  messagingSenderId:", firebaseConfig.messagingSenderId || "MISSING");
console.log("  appId:", maskValue(firebaseConfig.appId));
console.log("  isConfigValid:", isConfigValid);

if (missingEnvVars.length > 0) {
  console.error(
    "[Firebase] Missing required .env variables:",
    missingEnvVars.join(", ")
  );
}

if (placeholderEnvVars.length > 0) {
  console.error(
    "[Firebase] Placeholder values detected in .env:",
    placeholderEnvVars.join(", ")
  );
}

if (!isConfigValid) {
  console.error(
    "[Firebase] Invalid configuration. Copy frontend/.env.example to frontend/.env and paste your real Firebase Web App credentials from Firebase Console > Project Settings > Your apps."
  );
}
console.groupEnd();

let app = null;
let auth = null;
let db = null;

if (isConfigValid) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);

  console.log("[Firebase] Initialized successfully.");
  console.log("[Firebase] Active apps count:", getApps().length);
  console.log("[Firebase] App name:", app.name);

  // Non-blocking runtime check: confirms the API key is accepted by Google Identity Toolkit
  const verifyApiKey = async (apiKey) => {
    try {
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: "firebase-config-probe" }),
        }
      );
      const data = await response.json();
      const message = data?.error?.message || "";

      if (message.includes("API key not valid")) {
        console.error("[Firebase] API key verification FAILED.");
        console.error(
          "[Firebase] Root cause of auth/api-key-not-valid:",
          message
        );
        console.error(
          "[Firebase] Replace VITE_FIREBASE_API_KEY in frontend/.env with the Web API key from Firebase Console > Project Settings > Your apps, then restart the dev server."
        );
        return false;
      }

      console.log(
        "[Firebase] API key verification passed (Identity Toolkit accepts this key)."
      );
      return true;
    } catch (error) {
      console.warn(
        "[Firebase] API key verification skipped (network unavailable):",
        error?.message || error
      );
      return null;
    }
  };

  verifyApiKey(firebaseConfig.apiKey);
} else {
  console.error(
    "[Firebase] App NOT initialized — fix .env before using Authentication or Firestore."
  );
  console.error(
    "[Firebase] Root cause of Mock Mode (historical): isConfigValid was false because env vars were missing, placeholder, or the API key was hardcoded as a dummy value in firebase.js."
  );
}

export { auth, db, isConfigValid, firebaseConfig };
export default app;
