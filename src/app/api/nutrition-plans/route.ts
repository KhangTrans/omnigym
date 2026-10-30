import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(request: NextRequest) {
  return proxyToBackend("/api/nutrition-plans", request, "POST");
}

export async function GET(request: NextRequest) {
  return proxyToBackend(`/api/nutrition-plans${request.nextUrl.search}`, request, "GET");
}
