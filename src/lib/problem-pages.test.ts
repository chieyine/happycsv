import { describe, expect, it } from 'vitest';
import { getTool } from './registry';
import { PROBLEM_PAGES } from './problem-pages';
import { BATCH_TWO_PROBLEM_PAGES } from './problem-pages-batch-two';
import { BATCH_THREE_PROBLEM_PAGES } from './problem-pages-batch-three';
import { BATCH_FOUR_PROBLEM_PAGES } from './problem-pages-batch-four';
import { BATCH_FIVE_PROBLEM_PAGES } from './problem-pages-batch-five';
import { getPostBySlug } from './blog';

describe('problem-page catalogue', () => {
  it('contains the complete first and second batches', () => {
    expect(PROBLEM_PAGES).toHaveLength(67);
    expect(BATCH_TWO_PROBLEM_PAGES).toHaveLength(19);
    expect(BATCH_THREE_PROBLEM_PAGES).toHaveLength(12);
    expect(BATCH_FOUR_PROBLEM_PAGES).toHaveLength(12);
    expect(BATCH_FIVE_PROBLEM_PAGES).toHaveLength(12);
  });

  it('uses unique slugs, titles and descriptions', () => {
    for (const field of ['slug', 'title', 'description'] as const) {
      const values = PROBLEM_PAGES.map((page) => page[field]);
      expect(new Set(values).size, `duplicate ${field}`).toBe(values.length);
    }
  });

  it('connects every page to real content and a working tool route', () => {
    for (const page of PROBLEM_PAGES) {
      expect(getTool(page.toolSlug), `${page.slug}: missing tool ${page.toolSlug}`).toBeTruthy();
      expect(page.causes.length, `${page.slug}: causes`).toBeGreaterThanOrEqual(4);
      expect(page.fixSteps.length, `${page.slug}: fix steps`).toBeGreaterThanOrEqual(4);
      expect(page.verify.length, `${page.slug}: checks`).toBeGreaterThanOrEqual(4);
      expect(page.diagnosis.length, `${page.slug}: diagnosis`).toBeGreaterThanOrEqual(150);
      expect(page.caution.length, `${page.slug}: caution`).toBeGreaterThanOrEqual(60);
      for (const article of page.relatedArticles) {
        expect(getPostBySlug(article), `${page.slug}: missing article ${article}`).toBeTruthy();
      }
    }
  });

  it('uses secure primary-reference URLs where sources are provided', () => {
    for (const page of PROBLEM_PAGES) {
      for (const source of page.sources ?? []) {
        expect(source.url, `${page.slug}: insecure reference`).toMatch(/^https:\/\//);
        expect(source.title.trim().length, `${page.slug}: empty reference title`).toBeGreaterThan(5);
      }
    }
  });
});

import { PROBLEM_PAGE_FAQS } from './problem-page-faqs';
import { PROBLEM_PAGES as ALL_PROBLEM_PAGES } from './problem-pages';

describe('problem page FAQs', () => {
  it('only attaches questions to pages that exist', () => {
    const slugs = new Set(ALL_PROBLEM_PAGES.map((page) => page.slug));
    expect(Object.keys(PROBLEM_PAGE_FAQS).filter((slug) => !slugs.has(slug))).toEqual([]);
  });
});
