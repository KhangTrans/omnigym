import { io, Socket } from "socket.io-client";

let chatSocket: Socket | null = null;
let currentUserKey: string | null = null;

function getCurrentUserKey(): string | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("omnigym_user");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.id ? String(parsed.id) : raw;
  } catch {
    return raw;
  }
}

export function getChatSocket(): Socket | null {
  if (typeof window === "undefined") {
    return null;
  }

  const userKey = getCurrentUserKey();

  if (!userKey) {
    if (chatSocket) {
      chatSocket.disconnect();
      chatSocket = null;
      currentUserKey = null;
    }
    return null;
  }

  // Tái sử dụng socket instance đã có nếu user không đổi
  if (chatSocket && currentUserKey === userKey) {
    if (!chatSocket.connected && !chatSocket.active) {
      chatSocket.connect();
    }
    return chatSocket;
  }

  if (chatSocket) {
    chatSocket.disconnect();
    chatSocket = null;
  }

  currentUserKey = userKey;
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  chatSocket = io(`${backendUrl}/chat`, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 25,
    reconnectionDelay: 1000,
  });

  chatSocket.on("connect", () => {
    console.log("[Chat Socket] ✅ Đã kết nối WebSocket /chat thành công. Socket ID:", chatSocket?.id);
  });

  chatSocket.on("connect_error", (err) => {
    console.warn("[Chat Socket] ⚠️ Lỗi kết nối WebSocket:", err.message);
  });

  chatSocket.on("disconnect", (reason) => {
    console.log("[Chat Socket] ℹ️ Ngắt kết nối:", reason);
  });

  return chatSocket;
}

export function disconnectChatSocket() {
  if (chatSocket) {
    chatSocket.disconnect();
    chatSocket = null;
    currentUserKey = null;
  }
}

// ==========================================
// NOTIFICATIONS WEBSOCKET CLIENT
// ==========================================
let notifSocket: Socket | null = null;
let currentNotifUserKey: string | null = null;

export function getNotificationSocket(): Socket | null {
  if (typeof window === "undefined") {
    return null;
  }

  const userKey = getCurrentUserKey();

  if (!userKey) {
    if (notifSocket) {
      notifSocket.disconnect();
      notifSocket = null;
      currentNotifUserKey = null;
    }
    return null;
  }

  if (notifSocket && currentNotifUserKey === userKey) {
    if (!notifSocket.connected && !notifSocket.active) {
      notifSocket.connect();
    }
    return notifSocket;
  }

  if (notifSocket) {
    notifSocket.disconnect();
    notifSocket = null;
  }

  currentNotifUserKey = userKey;
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  notifSocket = io(`${backendUrl}/notifications`, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 25,
    reconnectionDelay: 1000,
  });

  notifSocket.on("connect", () => {
    console.log("[Notification Socket] ✅ Đã kết nối WebSocket /notifications thành công.");
  });

  notifSocket.on("connect_error", (err) => {
    console.warn("[Notification Socket] ⚠️ Lỗi kết nối WebSocket:", err.message);
  });

  return notifSocket;
}

export function disconnectNotificationSocket() {
  if (notifSocket) {
    notifSocket.disconnect();
    notifSocket = null;
    currentNotifUserKey = null;
  }
}

