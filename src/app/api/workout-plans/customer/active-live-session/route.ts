import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(request: Request) {
  return proxyToBackend(
    `/api/workout-plans/customer/active-live-session`,
    request,
    "GET"
  );
}
