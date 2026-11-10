import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/customers/me/training-progress", request, "GET");
}
