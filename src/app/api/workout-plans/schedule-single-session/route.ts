import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(request: NextRequest) {
  return proxyToBackend(
    "/api/workout-plans/schedule-single-session",
    request,
    "POST"
  );
}
