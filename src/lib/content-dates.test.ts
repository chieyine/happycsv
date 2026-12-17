import { describe, expect, it } from 'vitest';
import CONTENT_DATES from './content-dates.json';
import { contentFingerprints } from './content-fingerprints';

describe('content dates', () => {
  it('has a recorded date for every page whose content is current', () => {
    const recorded = CONTENT_DATES.pages as Record<string, { hash: string; date: string }>;
    const stale = Object.entries(contentFingerprints())
      .filter(([route, hash]) => recorded[route]?.hash !== hash)
      .map(([route]) => route);
    // If this fails, page content changed: run `npm run dates:sync` and commit the result.
    expect(stale).toEqual([]);
  });

  it('stores real calendar dates', () => {
    for (const { date } of Object.values(CONTENT_DATES.pages)) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(new Date(date).getTime())).toBe(false);
    }
  });
});
