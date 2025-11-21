import { NextRequest, NextResponse } from 'next/server';
import { getConfig } from '@/lib/config';
import { forwardToProviders } from '@/lib/delivery';
import { logError, logInfo } from '@/lib/logger';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const cfg = getConfig();

  // Simple shared-secret auth
  const token = req.headers.get('x-auth-token') || '';
  if (!cfg.webhookSecret || token !== cfg.webhookSecret) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  // Normalize payload to a canonical order object
  const canonical = normalizePayload(body);

  try {
    const results = await forwardToProviders(canonical);
    return NextResponse.json({ ok: true, forwarded: results });
  } catch (err: unknown) {
    logError('forward_failed', { err });
    return NextResponse.json({ ok: false, error: 'forward_failed' }, { status: 502 });
  }
}

function normalizePayload(input: Record<string, unknown>) {
  const get = (k: string) => {
    const v = input[k];
    return typeof v === 'string' ? v : v == null ? '' : String(v);
  };

  const orderId = get('orderId') || get('Order ID') || get('id') || '';
  const name = get('customerName') || get('Name') || get('Customer') || '';
  const address = get('address') || get('Address') || '';
  const items = get('items') || get('Items') || '';
  const phone = get('phone') || get('Phone') || '';
  const email = get('email') || get('Email') || '';

  return {
    orderId,
    customerName: name,
    address,
    items,
    phone,
    email,
    source: 'google_sheets',
    raw: input,
    receivedAt: new Date().toISOString()
  };
}
