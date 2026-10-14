import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: NextRequest) {
  const endpoint = `/api/trainers/me/customers${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, "GET");
}
