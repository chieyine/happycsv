import { describe, expect, it } from 'vitest';
import { TOOLS } from './registry';
import { getToolSEO } from './seo-content';
import { pageTitle } from './seo-title';
import { toolPageFaqs } from './tool-faqs';

describe('tool page FAQs', () => {
  it('gives every tool at least five questions (four when it takes no file) with no repeats', () => {
    for (const tool of TOOLS) {
      const faqs = toolPageFaqs(tool, getToolSEO(tool.slug)?.faqs);
      expect(faqs.length, tool.slug).toBeGreaterThanOrEqual(tool.maxFiles === 0 ? 4 : 5);
      expect(new Set(faqs.map((faq) => faq.question)).size, tool.slug).toBe(faqs.length);
    }
  });

  it('does not offer file questions for tools that take no file', () => {
    const generator = TOOLS.find((tool) => tool.maxFiles === 0);
    if (!generator) return;
    const questions = toolPageFaqs(generator).map((faq) => faq.question).join(' ');
    expect(questions).not.toMatch(/accept|how large|several files/i);
  });
});

describe('pageTitle', () => {
  it('adds the brand when it fits in 60 characters', () => {
    expect(pageTitle('Merge CSV Files')).toBe('Merge CSV Files | HappyCSV');
  });
  it('drops the brand when Google would cut it off', () => {
    const long = 'Convert CSV Coordinates to GeoJSON Without Swapping Latitude and Longitude';
    expect(pageTitle(`${long} | HappyCSV`)).toBe(long);
  });
});
