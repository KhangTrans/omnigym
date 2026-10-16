import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: NextRequest) {
  const endpoint = `/api/check-in/statistics${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, "GET");
}
