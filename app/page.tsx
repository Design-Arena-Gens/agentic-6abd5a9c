import { Suspense } from 'react';
import { getConfig } from '@/lib/config';

function CodeBlock({ children }: { children: string }) {
  return (
    <pre style={{ background: '#0b1220', color: '#e2e8f0', padding: 16, borderRadius: 8, overflowX: 'auto', fontSize: 13, lineHeight: 1.5 }}>
      <code>{children}</code>
    </pre>
  );
}

export default function Page() {
  const cfg = getConfig();
  const baseUrl = 'https://agentic-6abd5a9c.vercel.app';
  const exampleSecret = cfg.webhookSecret || 'REPLACE_WITH_LONG_RANDOM_SECRET';

  const appsScript = `// 1) In Google Sheets: Extensions -> Apps Script
// 2) Paste this code, replace SECRET and SHEET_NAME (if needed)
// 3) Add an Installable Trigger: Event type = On edit

const WEBHOOK_URL = '${baseUrl}/api/ingest';
const WEBHOOK_SECRET = '${exampleSecret}';
const SHEET_NAME = 'Sheet1'; // change if your sheet is named differently

function onEditTrigger(e) {
  try {
    const range = e && e.range;
    if (!range) return;

    const sheet = range.getSheet();
    if (sheet.getName() !== SHEET_NAME) return;

    const isChecked = String(e.value).toUpperCase() === 'TRUE';
    const bg = range.getBackground();
    const isYellow = bg && bg.toLowerCase() === '#ffff00';

    if (!isChecked || !isYellow) return; // only act when yellow checkbox becomes checked

    const row = range.getRow();
    const lastCol = sheet.getLastColumn();

    const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    const values = sheet.getRange(row, 1, 1, lastCol).getValues()[0];

    const payload = {};
    for (var i = 0; i < headers.length; i++) {
      var key = String(headers[i] || '').trim();
      if (!key) continue;
      payload[key] = values[i];
    }

    // Include meta
    payload.__rowNumber = row;
    payload.__sheet = SHEET_NAME;

    const res = UrlFetchApp.fetch(WEBHOOK_URL, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-auth-token': WEBHOOK_SECRET },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    // Optional: log response for debugging
    try { Logger.log(res.getResponseCode() + ' ' + res.getContentText()); } catch (err) {}
  } catch (err) {
    try { Logger.log('Error: ' + err); } catch (_) {}
  }
}
`;

  const envSample = `# Required
WEBHOOK_SECRET=${exampleSecret}

# Comma-separated https URLs of delivery providers to notify
DELIVERY_WEBHOOK_URLS=https://example-delivery-1.com/webhook,https://example-delivery-2.com/hook
`;

  const samplePayload = `{
  "orderId": "12345",
  "customerName": "John Doe",
  "address": "123 Main St, City",
  "items": "SKU-1 x2; SKU-2 x1",
  "phone": "+123456789",
  "email": "john@example.com",
  "__rowNumber": 10,
  "__sheet": "Sheet1"
}`;

  return (
    <Suspense>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>AI Delivery Agent</h1>
      <p style={{ marginBottom: 24 }}>Automatically forward Google Sheets orders to your delivery companies when you check a yellow checkbox.</p>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Environment configuration</h2>
        <p>Set these variables in Vercel project settings.</p>
        <CodeBlock>{envSample}</CodeBlock>
      </div>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Google Apps Script (On edit trigger)</h2>
        <p>Paste in Apps Script, then add an Installable on-edit trigger.</p>
        <CodeBlock>{appsScript}</CodeBlock>
      </div>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Test payload format</h2>
        <CodeBlock>{samplePayload}</CodeBlock>
      </div>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Health check</h2>
        <p>GET {baseUrl}/api/health</p>
      </div>
    </Suspense>
  );
}
