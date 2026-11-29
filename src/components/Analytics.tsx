'use client';

import { Analytics as VercelAnalytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function Analytics() {
  return (
    <>
      <VercelAnalytics
        beforeSend={(event) => {
          const url = new URL(event.url);
          return { ...event, url: `${url.origin}${url.pathname}` };
        }}
      />
      <SpeedInsights
        beforeSend={(event) => {
          const url = new URL(event.url);
          return { ...event, url: `${url.origin}${url.pathname}` };
        }}
      />
    </>
  );
}
