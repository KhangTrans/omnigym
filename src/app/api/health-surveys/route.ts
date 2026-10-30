import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(request: NextRequest) {
  return proxyToBackend("/api/health-surveys", request, "POST");
}

export async function GET(request: NextRequest) {
  return proxyToBackend(`/api/health-surveys${request.nextUrl.search}`, request, "GET");
}
