'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';

export default function WebVitals() {
  useEffect(() => {
    let lcp = 0;
    let cls = 0;
    let inp = 0;
    let sent = false;
    const observers: PerformanceObserver[] = [];

    const observe = (type: string, callback: (entries: PerformanceEntryList) => void) => {
      if (!PerformanceObserver.supportedEntryTypes?.includes(type)) return;
      try {
        const observer = new PerformanceObserver((list) => callback(list.getEntries()));
        const options = type === 'event'
          ? { type, buffered: true, durationThreshold: 40 }
          : { type, buffered: true };
        observer.observe(options as PerformanceObserverInit);
        observers.push(observer);
      } catch {
        // Unsupported performance entry options must not break the page.
      }
    };

    observe('largest-contentful-paint', (entries) => {
      const entry = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
      lcp = entry.startTime;
    });
    observe('layout-shift', (entries) => {
      entries.forEach((entry) => {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) cls += shift.value;
      });
    });
    observe('event', (entries) => {
      entries.forEach((entry) => {
        const duration = (entry as PerformanceEntry & { duration: number }).duration;
        if (duration > inp) inp = duration;
      });
    });

    const send = () => {
      if (sent) return;
      sent = true;
      if (lcp || cls || inp) {
        track('web_vitals', {
          lcp_ms: Math.round(lcp),
          cls: Number(cls.toFixed(3)),
          inp_ms: Math.round(inp),
        });
      }
      observers.forEach((observer) => observer.disconnect());
    };

    const timeout = window.setTimeout(send, 10000);
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') send();
    };
    window.addEventListener('pagehide', send, { once: true });
    document.addEventListener('visibilitychange', handleVisibility, { once: true });

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('pagehide', send);
      document.removeEventListener('visibilitychange', handleVisibility);
      observers.forEach((observer) => observer.disconnect());
    };
  }, []);

  return null;
}
