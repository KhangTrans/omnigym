import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/gym-info", request, "GET");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/gym-info", request, "POST");
}

export async function PUT(request: Request) {
  return proxyToBackend("/api/gym-info", request, "PUT");
}
