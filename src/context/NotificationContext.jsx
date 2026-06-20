import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useAuth } from "./AuthContext";
import { db } from "../firebase/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { currentUser, isFirebaseReady } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Real-time listener for current user's notifications
  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    if (!isFirebaseReady || !db) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const notificationsRef = collection(db, "notifications");
    console.log("[Notification] Query started", currentUser.uid);
    const notificationsQuery = query(
      notificationsRef,
      where("userId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

    let firstSnapshot = true;
    let unsubscribe = () => {};

    const sortNotifications = (items) =>
      [...items].sort((a, b) => {
        const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });

    const handleSnapshot = (snapshot) => {
      console.log("[Notification] Snapshot size:", snapshot.size);
      console.log("[Notification] Snapshot docs:", snapshot.docs);
      const data = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() });
      });
      const sortedData = sortNotifications(data);
      const unreadNotifications = sortedData.filter((item) => !item.isRead).length;
      setNotifications(sortedData);
      setLoading(false);
      console.log("[Notification] Bell count updated", unreadNotifications);
      if (firstSnapshot) {
        console.log("[Notification] Notifications loaded");
        firstSnapshot = false;
      } else {
        console.log("[Notification] Snapshot Updated");
      }
    };

    const handleError = (error, attemptedFallback = false) => {
      console.error("[Notification] Error listening to Firestore:", error);
      const errorMessage = String(error?.message || error || "");
      if (!attemptedFallback && (errorMessage.includes("requires an index") || errorMessage.includes("index not found"))) {
        toast("Notification index is still building. Please wait 1-2 minutes and refresh.");
        console.log("[Notification] Falling back to index-free query");
        const fallbackQuery = query(
          notificationsRef,
          where("userId", "==", currentUser.uid)
        );
        unsubscribe();
        unsubscribe = onSnapshot(
          fallbackQuery,
          handleSnapshot,
          (fallbackError) => handleError(fallbackError, true)
        );
        return;
      }
      setLoading(false);
    };

    unsubscribe = onSnapshot(notificationsQuery, handleSnapshot, (error) => handleError(error, false));

    return () => unsubscribe();
  }, [currentUser, isFirebaseReady]);

  // Create in-app notification document
  const createNotification = async (title, message, type = "info") => {
    if (!currentUser) return null;
    try {
      const notificationsRef = collection(db, "notifications");
      const payload = {
        userId: currentUser.uid,
        title,
        message,
        type,
        isRead: false,
        createdAt: serverTimestamp()
      };
      console.log("[Notification] Writing document:", payload);
      const docRef = await addDoc(notificationsRef, payload);
      console.log("[Notification] Created");
      console.log(`[Notification] Created: ID=${docRef.id}`);
      if (type === "warning" || type === "danger") {
        const audio = new Audio("/sounds/notification.mp3");
        audio.volume = 0.8;
        audio.play().catch(() => {});
      }
      return docRef.id;
    } catch (error) {
      console.error("[Notification] Error creating notification:", error);
      return null;
    }
  };

  // Mark a single notification as read
  const markAsRead = async (id) => {
    try {
      const docRef = doc(db, "notifications", id);
      await updateDoc(docRef, { isRead: true });
      console.log(`[Notification] Read: ID=${id}`);
    } catch (error) {
      console.error("[Notification] Error marking notification as read:", error);
    }
  };

  // Mark all unread notifications of the user as read using writeBatch
  const markAllAsRead = async () => {
    if (!currentUser) return;
    try {
      const unreadNotifications = notifications.filter((n) => !n.isRead);
      if (unreadNotifications.length === 0) return;

      const batch = writeBatch(db);
      unreadNotifications.forEach((n) => {
        const docRef = doc(db, "notifications", n.id);
        batch.update(docRef, { isRead: true });
      });

      await batch.commit();
      unreadNotifications.forEach((n) => {
        console.log(`[Notification] Read: ID=${n.id}`);
      });
    } catch (error) {
      console.error("[Notification] Error marking all notifications as read:", error);
    }
  };

  // Delete a single notification
  const deleteNotification = async (id) => {
    try {
      const docRef = doc(db, "notifications", id);
      await deleteDoc(docRef);
      console.log(`[Notification] Deleted: ID=${id}`);
    } catch (error) {
      console.error("[Notification] Error deleting notification:", error);
    }
  };

  // Delete all notifications for the current user using writeBatch
  const clearAllNotifications = async () => {
    if (!currentUser) return;
    try {
      if (notifications.length === 0) return;

      const batch = writeBatch(db);
      notifications.forEach((n) => {
        const docRef = doc(db, "notifications", n.id);
        batch.delete(docRef);
      });

      await batch.commit();
      console.log("[Notification] Cleared");
    } catch (error) {
      console.error("[Notification] Error clearing all notifications:", error);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        createNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAllNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
