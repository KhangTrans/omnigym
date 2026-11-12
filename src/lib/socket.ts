import { io, Socket } from "socket.io-client";

let chatSocket: Socket | null = null;
let currentToken: string | null = null;

export function getChatSocket(): Socket | null {
  if (typeof window === "undefined") {
    return null;
  }

  const token =
    localStorage.getItem("omnigym_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token");

  if (!token) {
    if (chatSocket) {
      chatSocket.disconnect();
      chatSocket = null;
      currentToken = null;
    }
    return null;
  }

  // Tái sử dụng socket instance đã có nếu token không đổi
  if (chatSocket && currentToken === token) {
    if (!chatSocket.connected && !chatSocket.active) {
      chatSocket.auth = { token: `Bearer ${token}` };
      chatSocket.connect();
    }
    return chatSocket;
  }

  if (chatSocket) {
    chatSocket.disconnect();
    chatSocket = null;
  }

  currentToken = token;
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  chatSocket = io(`${backendUrl}/chat`, {
    auth: (cb) => {
      const latestToken =
        typeof window !== "undefined"
          ? localStorage.getItem("omnigym_token") ||
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token")
          : null;
      cb({ token: latestToken ? `Bearer ${latestToken}` : "" });
    },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 15,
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
    currentToken = null;
  }
}

// ==========================================
// NOTIFICATIONS WEBSOCKET CLIENT
// ==========================================
let notifSocket: Socket | null = null;
let currentNotifToken: string | null = null;

export function getNotificationSocket(): Socket | null {
  if (typeof window === "undefined") {
    return null;
  }

  const token =
    localStorage.getItem("omnigym_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token");

  if (!token) {
    if (notifSocket) {
      notifSocket.disconnect();
      notifSocket = null;
      currentNotifToken = null;
    }
    return null;
  }

  if (notifSocket && currentNotifToken === token) {
    if (!notifSocket.connected && !notifSocket.active) {
      notifSocket.auth = { token: `Bearer ${token}` };
      notifSocket.connect();
    }
    return notifSocket;
  }

  if (notifSocket) {
    notifSocket.disconnect();
    notifSocket = null;
  }

  currentNotifToken = token;
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  notifSocket = io(`${backendUrl}/notifications`, {
    auth: (cb) => {
      const latestToken =
        typeof window !== "undefined"
          ? localStorage.getItem("omnigym_token") ||
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token")
          : null;
      cb({ token: latestToken ? `Bearer ${latestToken}` : "" });
    },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 15,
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
    currentNotifToken = null;
  }
}

