import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend("/api/gym-info/reviews/staff", request, "GET");
}
