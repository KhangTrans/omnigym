import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL;

const ADMIN_ALLOWED_ROLES = new Set([
  "ADMIN",
  "SYSTEM_ADMIN",
  "MANAGER",
  "STAFF",
]);
const MANAGER_ALLOWED_ROLES = new Set(["ADMIN", "SYSTEM_ADMIN", "MANAGER"]);
const TRAINER_ALLOWED_ROLES = new Set([
  "TRAINER",
  "ADMIN",
  "SYSTEM_ADMIN",
  "MANAGER",
]);

function extractRoles(profile: { role?: string; roles?: string[] }): Set<string> {
  const roles = new Set<string>();
  if (typeof profile.role === "string" && profile.role) {
    roles.add(profile.role.toUpperCase());
  }
  if (Array.isArray(profile.roles)) {
    for (const r of profile.roles) {
      if (typeof r === "string" && r) {
        roles.add(r.toUpperCase());
      }
    }
  }
  return roles;
}

function getFallbackRoute(roles: Set<string>): string {
  if (roles.has("ADMIN") || roles.has("SYSTEM_ADMIN") || roles.has("MANAGER") || roles.has("STAFF")) {
    return "/admin/dashboard";
  }
  if (roles.has("TRAINER")) {
    return "/trainer/dashboard";
  }
  return "/";
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isStaffRoute = pathname === "/staff" || pathname.startsWith("/staff/");
  const isManagerRoute = pathname === "/manager" || pathname.startsWith("/manager/");
  const isTrainerRoute = pathname === "/trainer" || pathname.startsWith("/trainer/");

  if (!isAdminRoute && !isStaffRoute && !isManagerRoute && !isTrainerRoute) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("omnigym_token")?.value;
  const refreshToken = request.cookies.get("omnigym_refresh_token")?.value;

  // Không có bất kỳ session cookie nào -> chuyển thẳng về trang đăng nhập cổng nội bộ
  if (!accessToken && !refreshToken) {
    return NextResponse.redirect(new URL("/portal/login", request.url));
  }

  // Nếu có access token và đã cấu hình BACKEND_URL, xác thực role trực tiếp từ backend
  if (accessToken && BACKEND_URL) {
    try {
      const cookieHeader = request.headers.get("cookie") || "";
      const res = await fetch(`${BACKEND_URL}/api/auth/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          ...(cookieHeader ? { cookie: cookieHeader } : {}),
        },
        signal: AbortSignal.timeout(4000),
      });

      if (res.ok) {
        const data = (await res.json().catch(() => null)) as {
          role?: string;
          roles?: string[];
          profile?: { role?: string; roles?: string[] };
        } | null;
        const profile = data?.profile ?? data;

        if (profile) {
          const roles = extractRoles(profile);
          if (roles.size > 0) {
            if ((isAdminRoute || isStaffRoute) && ![...ADMIN_ALLOWED_ROLES].some((r) => roles.has(r))) {
              return NextResponse.redirect(new URL(getFallbackRoute(roles), request.url));
            }
            if (isManagerRoute && ![...MANAGER_ALLOWED_ROLES].some((r) => roles.has(r))) {
              return NextResponse.redirect(new URL(getFallbackRoute(roles), request.url));
            }
            if (isTrainerRoute && ![...TRAINER_ALLOWED_ROLES].some((r) => roles.has(r))) {
              return NextResponse.redirect(new URL(getFallbackRoute(roles), request.url));
            }
          }
        }
      } else if ((res.status === 401 || res.status === 403) && !refreshToken) {
        return NextResponse.redirect(new URL("/portal/login", request.url));
      }
    } catch {
      // Nếu backend tạm thời không phản hồi, client-side layout guard (với authVerified) vẫn sẽ chặn render
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
  ],
};
