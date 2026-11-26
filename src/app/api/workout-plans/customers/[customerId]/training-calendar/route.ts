import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ customerId: string }> }
) {
  const { customerId } = await params;
  return proxyToBackend(
    `/api/workout-plans/customers/${customerId}/training-calendar`,
    request,
    "GET"
  );
}
