import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getTool, TOOLS } from './registry';
import { LANDING_PAGES } from './landing-pages';
import { PROBLEM_PAGE_FAQS } from './problem-page-faqs';
import { toolPageFaqs } from './tool-faqs';
import { PROBLEM_PAGES } from './problem-pages';
import { getToolSEO } from './seo-content';
import { getToolGuidance } from './tool-guidance';

/**
 * A fingerprint of each page's *content*, so the sitemap's <lastmod> moves only
 * when that page's words change. Design and layout edits leave these alone.
 *
 * Dates live in content-dates.json and are refreshed with `npm run dates:sync`.
 * `npm run dates:check` (part of `npm run verify`) fails if the file is stale.
 */

/** Static pages whose content is written in their page.tsx. */
export const STATIC_PAGES = ['/about', '/contact', '/security', '/privacy', '/changelog', '/architecture', '/supported-browsers', '/authors/chieyine-nelson'] as const;

function stable(value: unknown): unknown {
  if (value === null || typeof value !== 'object') return typeof value === 'function' || typeof value === 'symbol' ? undefined : value;
  if ('$$typeof' in (value as object)) return undefined; // React elements (icons) are presentation
  if (Array.isArray(value)) return value.map(stable);
  return Object.fromEntries(
    Object.keys(value as object).sort().map((key) => [key, stable((value as Record<string, unknown>)[key])]).filter(([, v]) => v !== undefined),
  );
}

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(stable(value))).digest('hex').slice(0, 16);

/** Page source with styling stripped, so only wording changes count. */
function staticPageText(route: string): string {
  const file = path.join(process.cwd(), 'src/app', route, 'page.tsx');
  return readFileSync(file, 'utf8')
    .replace(/className=(?:"[^"]*"|\{`[^`]*`\}|\{[^}]*\})/g, '')
    .replace(/\s+/g, ' ');
}

export function contentFingerprints(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const tool of TOOLS) {
    const seo = getToolSEO(tool.slug);
    out[`/tool/${tool.slug}`] = hash({ tool, seo, guidance: getToolGuidance(tool.slug, tool.description), faqs: toolPageFaqs(tool, seo?.faqs) });
  }
  // A landing page can share a slug with a tool; the landing page's own content wins.
  for (const page of LANDING_PAGES) {
    const tool = getTool(page.toolSlug);
    out[`/tool/${page.slug}`] = hash({ page, faqs: tool ? toolPageFaqs(tool, page.seo.faqs) : [] });
  }
  for (const page of PROBLEM_PAGES) out[`/fix/${page.slug}`] = hash({ page, faqs: PROBLEM_PAGE_FAQS[page.slug] || [] });
  for (const route of STATIC_PAGES) out[route] = hash(staticPageText(route));
  return out;
}
