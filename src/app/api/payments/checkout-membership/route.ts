import { NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/api-proxy';

export async function POST(request: NextRequest) {
  return proxyToBackend('/api/payments/checkout-membership', request, 'POST');
}
