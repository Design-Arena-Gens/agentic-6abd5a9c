import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'AI Delivery Agent Setup',
  description: 'Forward Google Sheets orders to delivery companies instantly.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif', color: '#0f172a' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px' }}>
          {children}
        </div>
      </body>
    </html>
  );
}
