'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    // Dev chunk URLs are not content-hashed, so a caching worker would pin stale code.
    if (process.env.NODE_ENV !== 'production') {
      void navigator.serviceWorker.getRegistrations().then((registrations) => registrations.forEach((registration) => void registration.unregister()));
      if ('caches' in window) void caches.keys().then((keys) => keys.filter((key) => key.startsWith('happycsv-')).forEach((key) => void caches.delete(key)));
      return;
    }

    const isSecureOrigin =
      window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!isSecureOrigin) return;

    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Registration can be blocked by browser privacy settings; fail silently.
    });
  }, []);

  return null;
}
