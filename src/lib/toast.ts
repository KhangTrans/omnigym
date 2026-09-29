// Standalone toast helper that works everywhere in client components
export const toast = {
  success: (msg: string) => {
    if (typeof window !== "undefined") {
      console.log("[Toast Success]:", msg);
      window.dispatchEvent(new CustomEvent("app:toast", { detail: { type: "success", title: msg } }));
    }
  },
  error: (msg: string) => {
    if (typeof window !== "undefined") {
      console.warn("[Toast Error]:", msg);
      window.dispatchEvent(new CustomEvent("app:toast", { detail: { type: "error", title: msg } }));
    }
  },
  info: (msg: string) => {
    if (typeof window !== "undefined") {
      console.log("[Toast Info]:", msg);
      window.dispatchEvent(new CustomEvent("app:toast", { detail: { type: "info", title: msg } }));
    }
  },
  warning: (msg: string) => {
    if (typeof window !== "undefined") {
      console.warn("[Toast Warning]:", msg);
      window.dispatchEvent(new CustomEvent("app:toast", { detail: { type: "warning", title: msg } }));
    }
  },
};
