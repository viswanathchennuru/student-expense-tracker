// Import and configure Firebase App and Messaging Compat libraries
importScripts("https://www.gstatic.com/firebasejs/10.14.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.0/firebase-messaging-compat.js");

// Initialize Firebase in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyB730HyZbiVOT28JvmDIQ3txslDjSdF0vk",
  authDomain: "student-expense-tracker-73396.firebaseapp.com",
  projectId: "student-expense-tracker-73396",
  storageBucket: "student-expense-tracker-73396.firebasestorage.app",
  messagingSenderId: "247340938253",
  appId: "1:247340938253:web:1756f987a1972e2dd25144"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("[FCM Service Worker] Received background message:", payload);

  const notificationTitle = payload.notification?.title || "Student Expense Tracker";
  const notificationOptions = {
    body: payload.notification?.body || "You have a new notification.",
    icon: "/favicon.svg",
    badge: "/favicon.svg",
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});