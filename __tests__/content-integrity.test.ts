import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { getToolSEO, type ToolSEO } from '@/lib/seo-content';
import { LANDING_PAGES } from '@/lib/landing-pages';
import { TOOLS } from '@/lib/registry';
import { ARTICLE_TOPICS, getArticleTool } from '@/lib/article-config';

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

});
