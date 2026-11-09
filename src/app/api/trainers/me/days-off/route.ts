import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: NextRequest) {
  const endpoint = `/api/trainers/me/days-off${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, "GET");
}

export async function POST(request: NextRequest) {
  return proxyToBackend("/api/trainers/me/days-off", request, "POST");
}
