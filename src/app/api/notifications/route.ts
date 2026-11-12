import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: NextRequest) {
  const endpoint = `/api/notifications${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, "GET");
}

export async function POST(request: NextRequest) {
  return proxyToBackend("/api/notifications", request, "POST");
}

export async function DELETE(request: NextRequest) {
  const endpoint = `/api/notifications${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, "DELETE");
}
