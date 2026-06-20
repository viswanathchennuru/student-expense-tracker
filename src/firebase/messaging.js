import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { toast } from "react-hot-toast";

// Initialize Firebase Cloud Messaging
let messaging = null;

try {
  // FCM is only supported in browser environments that support Service Workers and Push API
  if (typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window) {
    messaging = getMessaging();
  } else {
    console.warn("[FCM] Browser does not support service workers or push messaging.");
  }
} catch (error) {
  console.warn("[FCM] Messaging could not be initialized:", error);
}

export { messaging };

/**
 * Register/get the service worker registration
 */
export const registerServiceWorker = async () => {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js", {
        scope: "/"
      });
      return registration;
    } catch (error) {
      console.error("[FCM] Error registering service worker:", error);
      throw error;
    }
  }
  return null;
};

// Keep track of the active requestPermission promise to prevent concurrent calls
let permissionRequestPromise = null;

const requestNotificationPermission = async () => {
  if (permissionRequestPromise) {
    return permissionRequestPromise;
  }

  permissionRequestPromise = (async () => {
    try {
      const permission = await Notification.requestPermission();
      return permission;
    } finally {
      permissionRequestPromise = null;
    }
  })();

  return permissionRequestPromise;
};

/**
 * Request notification permission and get FCM token, then save to Firestore
 * @param {Object} user - The authenticated user object containing uid, email, displayName
 */
export const requestPermissionAndGetToken = async (user) => {
  if (!user) return null;

  try {
    // 1. Notification permission status log
    let permission = Notification.permission;
    console.log("[FCM] Permission status:", permission);

    if (permission === "default") {
      permission = await requestNotificationPermission();
      console.log("[FCM] Permission status:", permission);
    }

    if (permission !== "granted") {
      toast.error("Notifications are blocked or not allowed. Please allow notifications from your browser settings to receive real-time alerts.", {
        id: "fcm-permission-warning"
      });
      return null;
    }

    if (!messaging) {
      throw new Error("Messaging is not initialized.");
    }

    // 2. Register service worker
    const registration = await registerServiceWorker();
    if (!registration) {
      throw new Error("Service worker registration not found/supported.");
    }
    console.log("[FCM] Service Worker registered");

    // Wait until the service worker is active
    await navigator.serviceWorker.ready;

    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
    if (!vapidKey) {
      throw new Error("VAPID Key is missing! Please configure VITE_FIREBASE_VAPID_KEY in frontend/.env.");
    }

    // 3. Generate token
    console.log("[FCM] Generating token...");
    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration
    });

    if (token) {
      console.log("[FCM] Token generated:", token);

      // Save token in Firestore with all required fields (Requirement 1)
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        displayName: user.displayName || user.email?.split("@")[0],
        email: user.email,
        lastLogin: serverTimestamp(),
        fcmToken: token,
        notificationEnabled: true
      }, { merge: true });

      console.log("[FCM] Token saved");
      return token;
    } else {
      console.warn("[FCM] No FCM token returned.");
    }
  } catch (error) {
    console.error("[FCM] Error:", error);
  }
  return null;
};

/**
 * Listens for incoming messages when the app is in the foreground
 */
export const listenForForegroundMessages = () => {
  if (!messaging) return () => {};

  return onMessage(messaging, (payload) => {
    console.log("[FCM] Incoming notifications:", payload);

    if (Notification.permission === "granted") {
      try {
        const title = payload.notification?.title || "New Update";
        const options = {
          body: payload.notification?.body || "",
          icon: "/favicon.svg",
          badge: "/favicon.svg",
          data: payload.data
        };
        new Notification(title, options);
      } catch (err) {
        console.error("[FCM] Failed to show foreground native Notification:", err);
      }
    }
  });
};
