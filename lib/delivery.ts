import { getConfig } from './config';
import { logInfo, logWarn } from './logger';

export type CanonicalOrder = {
  orderId: string;
  customerName: string;
  address: string;
  items: string;
  phone?: string;
  email?: string;
  source: string;
  raw: Record<string, unknown>;
  receivedAt: string;
};

export async function forwardToProviders(order: CanonicalOrder) {
  const cfg = getConfig();
  if (cfg.deliveryWebhookUrls.length === 0) {
    logWarn('no_providers_configured');
    return [] as const;
  }

  const payload = {
    type: 'order.created',
    provider: 'agentic-forwarder',
    order
  };

  const results = await Promise.all(
    cfg.deliveryWebhookUrls.map(async (url) => {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'content-type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const ok = res.ok;
        const text = await res.text().catch(() => '');
        logInfo('forward_result', { url, status: res.status });
        return { url, status: res.status, ok, body: text.slice(0, 2000) };
      } catch (err) {
        logWarn('forward_error', { url, err });
        return { url, status: 0, ok: false, body: String(err) };
      }
    })
  );

  return results;
}
