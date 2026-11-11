import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; reviewId: string }> }
) {
  const { id, reviewId } = await params;
  return proxyToBackend(
    `/api/trainers/me/customers/${id}/milestones/${reviewId}`,
    request,
    "PUT"
  );
}
