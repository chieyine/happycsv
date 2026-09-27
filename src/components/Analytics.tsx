'use client';

import { Analytics as VercelAnalytics } from '@vercel/analytics/next';

export default function Analytics() {
  return <VercelAnalytics beforeSend={(event) => {
    const url = new URL(event.url);
    return { ...event, url: `${url.origin}${url.pathname}` };
  }} />;
}
