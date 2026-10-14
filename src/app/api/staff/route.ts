import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/staff", request, "GET");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/staff", request, "POST");
}
