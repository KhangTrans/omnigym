import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL;

export async function proxyToBackend(
  endpoint: string,
  request: Request,
  method: string = "POST"
) {
  try {
    if (!BACKEND_URL) {
      return NextResponse.json(
        { message: "Backend URL chưa được cấu hình trong biến môi trường." },
        { status: 500 }
      );
    }

    const isBodyAllowed = !["GET", "HEAD"].includes(method.toUpperCase());
    const body = isBodyAllowed ? await request.json().catch(() => ({})) : undefined;

    const authHeader = request.headers.get("authorization");
    const { search } = new URL(request.url);
    const targetUrl = search && !endpoint.includes("?") ? `${endpoint}${search}` : endpoint;

    const response = await fetch(`${BACKEND_URL}${targetUrl}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      ...(isBodyAllowed && body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error(`[API Proxy Error] Lỗi proxy tới ${BACKEND_URL}${endpoint}:`, error);
    return NextResponse.json(
      { message: error.message || "Đã xảy ra lỗi kết nối tới server backend." },
      { status: 500 }
    );
  }
}
