/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js");

// Kích hoạt ngay Service Worker mới khi có cập nhật, không chờ người dùng đóng tab
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});


// 1. Tải cấu hình Firebase động từ file .env thông qua API endpoint (Zero Hardcoding)
try {
  importScripts("/api/firebase-config");
} catch (e) {
  console.warn("[SW] Could not load /api/firebase-config:", e);
}

// 2. Khởi tạo Firebase App với cấu hình đọc từ file môi trường
const config = self.FIREBASE_CONFIG || {};

if (config.apiKey && firebase.apps.length === 0) {
  firebase.initializeApp(config);
}

let messaging = null;
try {
  if (firebase.apps.length > 0) {
    messaging = firebase.messaging();
  }
} catch (e) {
  console.warn("[SW] Failed to init messaging:", e);
}

if (messaging) {
  // Handle background push notifications (when website tab is closed or backgrounded)
  messaging.onBackgroundMessage((payload) => {
    console.log("[firebase-messaging-sw.js] Received background push notification:", payload);

    const title = payload.data?.title || payload.notification?.title || "OmniGym Fitness";
    const body = payload.data?.body || payload.data?.content || payload.notification?.body || "You have a new update.";
    const linkUrl = payload.data?.linkUrl || "/notifications";

    const notifTag = payload.data?.id || payload.data?.tag || "omnigym_notification";
    const notificationOptions = {
      body,
      icon: "/logo.png",
      badge: "/logo.png",
      tag: notifTag,
      renotify: true,
      vibrate: [200, 100, 200],
      data: {
        linkUrl,
        ...payload.data,
      },
      actions: [
        {
          action: "open_page",
          title: "View Now",
        },
      ],
    };

    self.registration.showNotification(title, notificationOptions);
  });
}

// Xử lý khi người dùng nhấn vào thông báo đẩy hoặc nhấn nút "View Now":
// Luôn điều hướng đến Bảng thông báo của Actor tương ứng:
// - Customer: /notifications
// - Trainer: /trainer/notifications
// - Admin: /admin/notifications
// - Manager: /manager/notifications
// - Staff: /staff/notifications
// Tái sử dụng tab đang mở, TUYỆT ĐỐI không mở thêm tab mới!
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  // Xác định trang đích:
  // - Đối với Tin nhắn Chat (UC-29): Mở trực tiếp khung chat với đối tác (partnerId)
  // - Đối với các thông báo hệ thống khác: Luôn mở Bảng thông báo của Actor tương ứng
  let targetPath = event.notification.data?.linkUrl || "/notifications";
  const notifType = event.notification.data?.type || "";

  if (notifType === "CHAT_MESSAGE" || targetPath.includes("/chat") || targetPath.includes("/messages")) {
    // Giữ nguyên targetPath kèm query parameter partnerId
  } else if (targetPath.includes("/trainer")) {
    targetPath = "/trainer/notifications";
  } else if (targetPath.includes("/admin")) {
    targetPath = "/admin/notifications";
  } else if (targetPath.includes("/manager")) {
    targetPath = "/manager/notifications";
  } else if (targetPath.includes("/staff")) {
    targetPath = "/staff/notifications";
  } else {
    targetPath = "/notifications";
  }

  const targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windowClients) => {
      // 1. Quét tìm tất cả các tab OmniGym đang mở (cùng origin hoặc cùng domain)
      let existingClient = null;

      // Ưu tiên 1: Tab đang ở sẵn đúng trang thông báo của actor
      for (const client of windowClients) {
        try {
          if (client.url.includes(targetPath) && "focus" in client) {
            existingClient = client;
            break;
          }
        } catch (e) {}
      }

      // Ưu tiên 2: Bất kỳ tab nào của OmniGym đang mở
      if (!existingClient) {
        for (const client of windowClients) {
          try {
            const clientOrigin = new URL(client.url).origin;
            if (clientOrigin === self.location.origin && "focus" in client) {
              existingClient = client;
              break;
            }
          } catch (e) {}
        }
      }

      // 2. Nếu đã có tab OmniGym đang mở:
      if (existingClient) {
        // Focus tab lên màn hình trước tiên
        if ("focus" in existingClient) {
          try {
            await existingClient.focus();
          } catch (e) {}
        }

        // Bắn message để Next.js router điều hướng mượt mà
        try {
          existingClient.postMessage({
            type: "NOTIFICATION_CLICK_NAVIGATE",
            url: targetPath,
          });
        } catch (e) {}

        // Nếu tab chưa ở đúng trang thông báo thì điều hướng tab đó đến bảng thông báo
        if (!existingClient.url.includes(targetPath) && "navigate" in existingClient) {
          try {
            await existingClient.navigate(targetUrl);
          } catch (e) {}
        }
        return;
      }

      // 3. CHỈ KHI không có bất kỳ tab nào của OmniGym đang mở, mới mở tab mới
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
