import {
  messaging,
  getToken,
  onMessage,
  deleteToken
} from "../firebase";
import { API_URL } from "./api";

export const requestNotificationPermission =
  async () => {
    if (!messaging) {
      console.warn("Messaging not initialized. Check browser support or connection (HTTPS/localhost).");
      return null;
    }
    try {
      const permission =
        await Notification.requestPermission();

      if (permission !== "granted") {
        console.log(
          "Notification permission denied"
        );
        return null;
      }

      const token = await getToken(
        messaging,
        {
          vapidKey: "BEfjmhBFVXfJaG3HXSpq1CrAj_Y7TgY5o6PPdvO1VB8vLD9YNH_VzphoEqVPMdJsOq1vglrvHII4JKql0iJvBoo",
        }
      );

      console.log("ADMIN FCM TOKEN:", token);

      localStorage.setItem('fcmToken', token);

      // Save token to backend if admin is logged in
      const adminToken = localStorage.getItem('adminToken');
      if (adminToken && token) {
        await fetch(`${API_URL}/auth/fcm-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
          },
          body: JSON.stringify({ fcmToken: token })
        });
        console.log("Admin FCM Token saved to backend");
      }

      return token;
    } catch (error) {
      console.log(
        "Notification Permission Error:",
        error
      );
    }
  };

export const firebaseOnMessage = (callback) => {
  if (!messaging) {
    console.warn("Messaging not initialized. Skipping foreground listener.");
    return () => {};
  }
  return onMessage(messaging, (payload) => {
    callback(payload);
  });
};

export const removeFcmToken = async () => {
  const adminToken = localStorage.getItem('adminToken');
  if (adminToken) {
    try {
      await fetch(`${API_URL}/auth/fcm-token`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    } catch (error) {
      console.error('Failed to clear server FCM token:', error);
    }
  }

  if (!messaging) return;
  try {
    const currentToken = localStorage.getItem('fcmToken');
    if (currentToken) {
      await deleteToken(messaging);
      localStorage.removeItem('fcmToken');
      console.log('Admin FCM Token deleted successfully');
    }
  } catch (error) {
    console.error('Error deleting FCM token:', error);
  }
};
