import { authFetch } from "@/app/AuthProvider";

export interface RequestOptions extends Omit<RequestInit, "body"> {
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: any;
}

export class ApiError<T = any> extends Error {
  status: number;
  data: T;

  constructor(message: string, status: number, data?: T) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data as T;
  }
}

/**
 * Hàm request dùng chung cho toàn bộ ứng dụng:
 * - Tự động gắn Bearer Token & Silent Refresh qua authFetch
 * - Tự động định dạng params URL (query string)
 * - Tự động xử lý FormData vs JSON Body
 * - Tự động parse Response và throw ApiError khi có lỗi HTTP
 */
export async function request<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, body, headers: customHeaders, ...customConfig } = options;

  let url = endpoint;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        searchParams.append(key, String(val));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (!isFormData && body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await authFetch(url, {
    ...customConfig,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get("content-type");
  const data = contentType?.includes("application/json")
    ? await response.json().catch(() => ({}))
    : await response.text().catch(() => "");

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login") &&
      !url.includes("/api/auth/login")
    ) {
      // Khi authFetch đã cố refresh nhưng vẫn nhận mã 401 -> phiên đăng nhập hết hạn hoàn toàn
      localStorage.removeItem("omnigym_token");
      localStorage.removeItem("omnigym_refresh_token");
      localStorage.removeItem("omnigym_user");
      window.dispatchEvent(new CustomEvent("omnigym:auth_expired"));
    }
    const errorMessage =
      (data && typeof data === "object" && (data.message || data.error)) ||
      (typeof data === "string" &&
      data.length > 0 &&
      !data.includes("<!DOCTYPE") &&
      !data.includes("<html")
        ? data
        : `Request failed with status code ${response.status}`);
    throw new ApiError(errorMessage, response.status, data);
  }

  return data as T;
}

export const api = {
  get: <T = any>(url: string, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "GET" }),

  post: <T = any>(url: string, body?: any, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "POST", body }),

  put: <T = any>(url: string, body?: any, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "PUT", body }),

  patch: <T = any>(url: string, body?: any, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "PATCH", body }),

  delete: <T = any>(url: string, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "DELETE" }),

  /**
   * Gọi raw fetch với token và auto refresh nếu cần truy cập trực tiếp Response object
   */
  raw: authFetch,
};

export default api;
