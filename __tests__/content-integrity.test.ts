import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { ARTICLE_TOPICS, getArticleTool } from '@/lib/article-config';
import { getLandingPagesForTool, isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { TOOLS } from '@/lib/registry';
import { getToolSEO, type ToolSEO } from '@/lib/seo-content';
import { TOOL_SEO_PROFILES } from '@/lib/tool-seo-profiles';

const blogDir = path.join(process.cwd(), 'blog');
const blogSlugs = new Set(
  readdirSync(blogDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''))
);
const toolSlugs = new Set(TOOLS.map((tool) => tool.slug));

function collectRelatedArticles(seo: unknown): Array<{ source: string; articles: string[] }> {
  const results: Array<{ source: string; articles: string[] }> = [];
  const entry = seo as { relatedArticles?: string[] };
  if (entry?.relatedArticles) results.push({ source: '', articles: entry.relatedArticles });
  return results;
}

describe('content integrity', () => {
  it('has unique tool slugs in the registry', () => {
    const slugs = TOOLS.map((tool) => tool.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('references only existing blog posts in tool SEO content, without duplicates', () => {
    const allSeo: Array<[string, ToolSEO]> = TOOLS.map(tool => [tool.slug, getToolSEO(tool.slug)!]);
    for (const [slug, seo] of allSeo) {
      for (const { articles } of collectRelatedArticles(seo)) {
        expect(articles.length, `${slug} has duplicate relatedArticles`).toBe(new Set(articles).size);
        for (const article of articles) {
          expect(blogSlugs.has(article), `${slug} links to missing blog post "${article}"`).toBe(true);
        }
      }
      for (const tool of seo.relatedTools ?? []) {
        expect(toolSlugs.has(tool), `${slug} links to missing tool "${tool}"`).toBe(true);
      }
    }
  });

  it('references only existing blog posts and tools in landing pages', () => {
    for (const page of LANDING_PAGES) {
      const articles = page.seo.relatedArticles ?? [];
      expect(articles.length, `${page.slug} has duplicate relatedArticles`).toBe(new Set(articles).size);
      for (const article of articles) {
        expect(blogSlugs.has(article), `${page.slug} links to missing blog post "${article}"`).toBe(true);
      }
      for (const relatedTool of page.seo.relatedTools ?? []) {
        expect(toolSlugs.has(relatedTool), `${page.slug} links to missing tool "${relatedTool}"`).toBe(true);
      }
      expect(toolSlugs.has(page.toolSlug), `${page.slug} maps to missing tool "${page.toolSlug}"`).toBe(true);
    }
  });

  it('maps every article topic slug to a recommended tool', () => {
    const articleSlugs = Object.values(ARTICLE_TOPICS).flatMap((topic) => topic.slugs as readonly string[]);
    for (const slug of articleSlugs) {
      expect(getArticleTool(slug), `article "${slug}" has no TOOL_BY_SLUG mapping`).not.toBeNull();
      expect(existsSync(path.join(blogDir, `${slug}.md`)), `article "${slug}" has no blog post`).toBe(true);
    }
  });

  it('gives all 101 tools unique, non-cliche SEO profiles and FAQs', () => {
    const bannedAiWords = /\b(seamlessly|delve|effortlessly|streamline|leverage|empower|game-changer|unlock|robust|comprehensive|elevate|harness|cutting-edge|in today's landscape|whether you're a|dive into)\b/i;

    for (const tool of TOOLS) {
      expect(TOOL_SEO_PROFILES[tool.slug], `${tool.slug} missing from TOOL_SEO_PROFILES`).toBeDefined();
      const seo = getToolSEO(tool.slug);
      expect(seo).not.toBeNull();
      expect(seo!.hasUniqueFaqs, `${tool.slug} missing unique FAQs`).toBe(true);
      expect(seo!.faqs.length, `${tool.slug} needs >= 2 FAQs`).toBeGreaterThanOrEqual(2);
      expect(seo!.howToSteps.length, `${tool.slug} needs >= 3 howToSteps`).toBeGreaterThanOrEqual(3);
      expect(seo!.whyPoints.length, `${tool.slug} needs >= 3 whyPoints`).toBeGreaterThanOrEqual(3);
      expect(seo!.seoTitle, `${tool.slug} seoTitle missing | HappyCSV`).toMatch(/\| HappyCSV$/);
      expect(bannedAiWords.test(JSON.stringify(seo)), `${tool.slug} contains banned AI wording`).toBe(false);
    }
  });

  it('enriches all 42 landing pages cleanly without duplicate parent copy or AI cliches', () => {
    const bannedAiWords = /\b(seamlessly|delve|effortlessly|streamline|leverage|empower|game-changer|unlock|robust|comprehensive|elevate|harness|cutting-edge|in today's landscape|whether you're a|dive into)\b/i;
    const seenTitles = new Set<string>();

    expect(LANDING_PAGES.length).toBe(42);
    expect(getLandingPagesForTool('csv-to-excel').length).toBeGreaterThanOrEqual(8);
    expect(getLandingPagesForTool('merge-csv').length).toBeGreaterThanOrEqual(2);
    for (const page of LANDING_PAGES) {
      expect(isLandingPageIndexable(page), `${page.slug} should be indexable`).toBe(true);
      const parentSeo = getToolSEO(page.toolSlug)!;
      expect(page.seo.seoTitle, `${page.slug} missing seoTitle`).toMatch(/\| HappyCSV$/);
      expect(seenTitles.has(page.seo.seoTitle!), `${page.slug} duplicates another seoTitle`).toBe(false);
      seenTitles.add(page.seo.seoTitle!);

      expect(page.seo.metaDescription).not.toBe(parentSeo.metaDescription);
      expect(page.seo.workflowContext?.length ?? 0, `${page.slug} needs workflowContext`).toBeGreaterThan(40);
      expect(page.seo.checklistItems?.length ?? 0, `${page.slug} needs >= 3 checklistItems`).toBeGreaterThanOrEqual(3);
      expect(page.seo.commonPitfalls?.length ?? 0, `${page.slug} needs >= 2 commonPitfalls`).toBeGreaterThanOrEqual(2);
      expect(page.seo.hasUniqueFaqs).toBe(true);
      expect(page.seo.faqs.length).toBeGreaterThanOrEqual(2);
      expect(page.seo.faqs[0]?.question).not.toBe(parentSeo.faqs[0]?.question);
      expect(bannedAiWords.test(JSON.stringify(page.seo)), `${page.slug} contains banned AI wording`).toBe(false);
    }
  });

  it('keeps all 67 problem pages and 54 blog posts free of AI cliches and em-dash padding', () => {
    const bannedBlogAiWords = /\b(seamlessly|delve|effortlessly|streamline|leverage|empower|game-changer|unlock|robust|comprehensive|elevate|harness|cutting-edge|in today's landscape|whether you're a|dive into|utilize|utilizing|utilized|crucial|moreover|furthermore|in summary|in conclusion)\b/i;

    for (const page of PROBLEM_PAGES) {
      expect(bannedBlogAiWords.test(JSON.stringify(page)), `problem page ${page.slug} contains banned AI wording`).toBe(false);
    }

    for (const slug of blogSlugs) {
      const raw = readFileSync(path.join(blogDir, `${slug}.md`), 'utf8');
      const fm = raw.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
      const body = fm ? fm[1] : raw;
      const prose = body
        .split(/(```[\s\S]*?```|`[^`\n]+`|\]\([^)\s]+\))/g)
        .filter((_, idx) => idx % 2 === 0)
        .join('\n');

      expect(bannedBlogAiWords.test(prose), `blog/${slug}.md contains banned AI wording`).toBe(false);
      expect(prose.includes('—'), `blog/${slug}.md should not contain em-dash padding`).toBe(false);
    }
  });

});
