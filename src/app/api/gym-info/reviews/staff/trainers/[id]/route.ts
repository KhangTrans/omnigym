import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyToBackend(
    `/api/gym-info/reviews/staff/trainers/${id}`,
    request,
    "GET"
  );
}
