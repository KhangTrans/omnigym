import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api-proxy";

async function handleRequest(
  request: NextRequest,
  paramsPromise: Promise<{ path: string[] }>
) {
  const { path } = await paramsPromise;
  const endpoint = `/api/check-in/${path.join("/")}${request.nextUrl.search}`;
  return proxyToBackend(endpoint, request, request.method);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleRequest(request, params);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleRequest(request, params);
}
