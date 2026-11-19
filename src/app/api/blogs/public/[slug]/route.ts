import { proxyToBackend } from "@/lib/api-proxy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  return proxyToBackend(`/api/blogs/public/${slug}`, request, "GET");
}
