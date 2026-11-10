import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const endpoint = `/api/trainers/me/customers/${id}/training-progress${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, "GET");
}
