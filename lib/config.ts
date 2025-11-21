export type AppConfig = {
  webhookSecret: string | null;
  deliveryWebhookUrls: string[];
};

export function getConfig(): AppConfig {
  const webhookSecret = process.env.WEBHOOK_SECRET ?? null;
  const urls = (process.env.DELIVERY_WEBHOOK_URLS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  return {
    webhookSecret,
    deliveryWebhookUrls: urls
  };
}
