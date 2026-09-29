import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(request: Request) {
  return proxyToBackend("/api/exercises/upload-video", request, "POST");
}
