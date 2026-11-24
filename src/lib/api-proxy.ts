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
        { message: "Backend URL is not configured in environment variables." },
        { status: 500 }
      );
    }

    const isBodyAllowed = !["GET", "HEAD"].includes(method.toUpperCase());
    const body = isBodyAllowed ? await request.json().catch(() => ({})) : undefined;

    const cookieHeader = request.headers.get("cookie") || "";
    let authHeader = request.headers.get("authorization");
    if (!authHeader && cookieHeader) {
      const match = cookieHeader.match(/(?:^|;\s*)(?:omnigym_token|token|accessToken)=([^;]+)/);
      if (match) {
        authHeader = `Bearer ${decodeURIComponent(match[1])}`;
      }
    }
    const { search } = new URL(request.url);
    const targetUrl = search && !endpoint.includes("?") ? `${endpoint}${search}` : endpoint;

    const response = await fetch(`${BACKEND_URL}${targetUrl}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(cookieHeader ? { cookie: cookieHeader } : {}),
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      ...(isBodyAllowed && body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const data = await response.json().catch(() => ({}));
    const nextRes = NextResponse.json(data, { status: response.status });

    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      for (const cookie of setCookies) {
        nextRes.headers.append("set-cookie", cookie);
      }
    } else {
      const singleSetCookie = response.headers.get("set-cookie");
      if (singleSetCookie) {
        nextRes.headers.append("set-cookie", singleSetCookie);
      }
    }

    return nextRes;
  } catch (error: any) {
    console.error(`[API Proxy Error] Lỗi proxy tới ${BACKEND_URL}${endpoint}:`, error);
    return NextResponse.json(
      { message: error.message || "Failed to connect to backend server." },
      { status: 500 }
    );
  }
}
