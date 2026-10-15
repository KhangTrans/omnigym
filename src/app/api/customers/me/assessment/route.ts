import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/customers/me/assessment", request, "GET");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/customers/me/assessment", request, "POST");
}
