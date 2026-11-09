import { proxyToBackend } from "@/lib/api-proxy";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyToBackend(`/api/trainers/me/days-off/${id}`, request, "DELETE");
}
