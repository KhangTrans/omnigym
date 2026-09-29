import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/packages", request, "GET");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/packages", request, "POST");
}
