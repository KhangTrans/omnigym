import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.search;
  return proxyToBackend(`/api/payments/refund-requests${search}`, request, "GET");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/payments/refund-requests", request, "POST");
}
