import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyToBackend(`/api/workout-plans/plateau-alerts/${id}`, request, "PUT");
}
