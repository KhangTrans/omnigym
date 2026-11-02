import { proxyToBackend } from "@/lib/api-proxy";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  return proxyToBackend(
    `/api/workout-plans/sessions/${sessionId}/reschedule-request`,
    request,
    "POST"
  );
}
