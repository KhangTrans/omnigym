import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  return proxyToBackend(
    `/api/workout-plans/sessions/${id}/trainer-reschedule-slots?${searchParams.toString()}`,
    request,
    "GET"
  );
}
