import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend(
    "/api/customer-availabilities/my-availability",
    request,
    "GET"
  );
}

export async function PUT(request: Request) {
  return proxyToBackend(
    "/api/customer-availabilities/my-availability",
    request,
    "PUT"
  );
}
