'use client';

import Script from 'next/script';

export default function Analytics() {
  // You can make this dynamic with env vars if needed
  // process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN
  const domain = 'happycsv.com';
  
  return (
    <Script
      defer
      data-domain={domain}
      src="https://plausible.io/js/script.js"
      strategy="afterInteractive"
    />
  );
}
