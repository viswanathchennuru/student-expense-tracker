const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");

initializeApp();

exports.sendPushNotification = onDocumentCreated("notifications/{notificationId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) {
    console.log("[Cloud Function] No data associated with the event");
    return;
  }

  const notificationId = event.params.notificationId;
  const data = snapshot.data();

  // Logging: [Cloud Function] Notification received
  console.log(`[Cloud Function] Notification received: ID=${notificationId}`, data);

  const { userId, fcmToken, title, body } = data;

  // Duplicate / Idempotency Check:
  // If the notification document is already marked as 'sent' or 'failed', skip sending.
  if (data.status === "sent" || data.status === "failed") {
    console.log(`[Cloud Function] Notification ${notificationId} already has status: ${data.status}. Skipping.`);
    return;
  }

  if (!fcmToken) {
    console.error(`[Cloud Function] Notification failed: fcmToken is missing for notification ${notificationId}`);
    await snapshot.ref.update({
      status: "failed",
      error: "Missing fcmToken",
      updatedAt: FieldValue.serverTimestamp()
    });
    return;
  }

  if (!title || !body) {
    console.error(`[Cloud Function] Notification failed: title or body is missing for notification ${notificationId}`);
    await snapshot.ref.update({
      status: "failed",
      error: "Missing title or body",
      updatedAt: FieldValue.serverTimestamp()
    });
    return;
  }

  // Construct message payload supporting Chrome on Android, desktop browsers, and browser closed state
  const message = {
    token: fcmToken,
    notification: {
      title: title,
      body: body
    },
    webpush: {
      notification: {
        title: title,
        body: body,
        icon: "/favicon.svg",
        badge: "/favicon.svg"
      },
      headers: {
        Urgency: "high"
      }
    }
  };

  try {
    // Logging: [Cloud Function] Sending push notification
    console.log(`[Cloud Function] Sending push notification for user ${userId || "unknown"} to token ${fcmToken.slice(0, 15)}...`);

    const response = await getMessaging().send(message);

    // Logging: [Cloud Function] Notification sent successfully
    console.log(`[Cloud Function] Notification sent successfully: messageId=${response}`);

    // Update document status to 'sent'
    await snapshot.ref.update({
      status: "sent",
      messageId: response,
      updatedAt: FieldValue.serverTimestamp()
    });

  } catch (error) {
    // Logging: [Cloud Function] Notification failed
    console.error(`[Cloud Function] Notification failed:`, error);

    // Update document status to 'failed'
    await snapshot.ref.update({
      status: "failed",
      error: error.message || String(error),
      updatedAt: FieldValue.serverTimestamp()
    });

    // Token Cleanup Logic:
    // If the token is invalid, expired, or not registered, clear it from the user's document in Firestore.
    const invalidTokenErrors = [
      "messaging/registration-token-not-registered",
      "messaging/invalid-registration-token",
      "messaging/invalid-argument"
    ];

    if (userId && (invalidTokenErrors.includes(error.code) || (error.message && error.message.includes("registration-token-not-registered")))) {
      console.log(`[Cloud Function] Cleaning up invalid/expired token for user ${userId} due to error code: ${error.code || "unknown"}`);
      try {
        const userRef = getFirestore().collection("users").doc(userId);
        await userRef.update({
          fcmToken: FieldValue.delete(),
          notificationEnabled: false,
          tokenCleanupAt: FieldValue.serverTimestamp(),
          tokenCleanupReason: error.code || error.message
        });
        console.log(`[Cloud Function] Successfully removed invalid token for user ${userId}`);
      } catch (dbError) {
        console.error(`[Cloud Function] Failed to clean up invalid token in Firestore for user ${userId}:`, dbError);
      }
    }
  }
});
