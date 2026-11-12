import { initializeApp, getApps, getApp } from "firebase/app";
import { getMessaging, getToken, onMessage, isSupported, Messaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "",
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

/**
 * Lấy instance Messaging nếu trình duyệt hỗ trợ
 */
export async function getFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === "undefined") return null;
  const supported = await isSupported().catch(() => false);
  if (!supported) return null;
  return getMessaging(app);
}

/**
 * Yêu cầu quyền gửi thông báo từ người dùng và lấy FCM registration token
 */
export async function requestFcmToken(): Promise<string | null> {
  try {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return null;
    }

    const supported = await isSupported().catch(() => false);
    if (!supported) {
      console.warn("[FCM] Push notifications not supported in this browser.");
      return null;
    }

    // Yêu cầu quyền từ trình duyệt
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.warn("[FCM] Notification permission was not granted:", permission);
      return null;
    }

    // Đăng ký Service Worker chuẩn (cấu hình được nạp tự động qua /api/firebase-config)
    let registration: ServiceWorkerRegistration | undefined;
    if ("serviceWorker" in navigator) {
      registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      await registration.update();
      await navigator.serviceWorker.ready;
    }

    const messaging = getMessaging(app);
    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || "";

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    return token;
  } catch (error) {
    console.warn("[FCM] Failed to obtain FCM token:", error);
    return null;
  }
}

/**
 * Lắng nghe thông báo đẩy khi người dùng đang mở tab (Foreground Push)
 */
export async function onForegroundMessage(
  callback: (payload: { title?: string; body?: string; linkUrl?: string; data?: any }) => void
): Promise<(() => void) | null> {
  try {
    const messaging = await getFirebaseMessaging();
    if (!messaging) return null;

    return onMessage(messaging, (payload) => {
      const title = payload.notification?.title || payload.data?.title || "OmniGym";
      const body = payload.notification?.body || payload.data?.body || payload.data?.content || "";
      const linkUrl = payload.data?.linkUrl || "/notifications";
      callback({ title, body, linkUrl, data: payload.data });
    });
  } catch (err) {
    console.warn("[FCM] Error setting up onForegroundMessage:", err);
    return null;
  }
}
