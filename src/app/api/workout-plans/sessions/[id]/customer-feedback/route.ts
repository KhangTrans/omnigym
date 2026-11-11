import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyToBackend(
    `/api/workout-plans/sessions/${id}/customer-feedback`,
    request,
    "GET"
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyToBackend(
    `/api/workout-plans/sessions/${id}/customer-feedback`,
    request,
    "POST"
  );
}
