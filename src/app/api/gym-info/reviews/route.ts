import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(request: Request) {
  return proxyToBackend("/api/gym-info/reviews", request, "POST");
}
