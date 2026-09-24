import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/facilities", request, "GET");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/facilities", request, "POST");
}
