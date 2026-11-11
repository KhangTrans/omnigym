import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyToBackend(`/api/gym-info/reviews/staff/${id}/reply`, request, "POST");
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyToBackend(`/api/gym-info/reviews/staff/${id}/reply`, request, "PUT");
}
