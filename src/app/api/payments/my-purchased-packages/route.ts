import { NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/api-proxy';

export async function GET(request: NextRequest) {
  return proxyToBackend('/api/payments/my-purchased-packages', request, 'GET');
}
