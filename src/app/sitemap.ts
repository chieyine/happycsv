import { getAllPosts } from '@/lib/blog';
import { isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { TOOLS } from '@/lib/registry';
import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://happycsv.com';
  const pageUrl = (path: string) => `${baseUrl}${path === '/' ? '/' : `${path}/`}`;
  // Keep generated timestamps stable. A changing timestamp on every build makes
  // crawlers repeatedly re-evaluate unchanged pages.
  const siteLastModified = new Date('2026-11-29T00:00:00.000Z');
  const routes = new Map<string, MetadataRoute.Sitemap[number]>();
  // Keep the highest-priority entry when two sources produce the same URL
  // (e.g. a slug that is both a registered tool and an indexable landing page).
  const add = (entry: MetadataRoute.Sitemap[number]) => {
    const existing = routes.get(entry.url);
    if (!existing || (entry.priority ?? 0) > (existing.priority ?? 0)) routes.set(entry.url, entry);
  };

  add({
    url: pageUrl('/'),
    lastModified: siteLastModified,
    changeFrequency: 'weekly',
    priority: 1.0,
  });

  // All tool pages
  TOOLS.forEach((tool) => {
    add({
      url: pageUrl(`/tool/${tool.slug}`),
      lastModified: siteLastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  });

  // Blog Index
  add({
    url: pageUrl('/blog'),
    lastModified: siteLastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  });

  ['/about', '/contact', '/security', '/privacy', '/changelog', '/architecture', '/supported-browsers', '/authors/chieyine-nelson'].forEach((path) => {
    add({
      url: pageUrl(path),
      lastModified: siteLastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    });
  });

  add({ url: pageUrl('/guides'), lastModified: siteLastModified, changeFrequency: 'monthly', priority: 0.7 });
  add({ url: pageUrl('/fix'), lastModified: siteLastModified, changeFrequency: 'monthly', priority: 0.8 });
  add({ url: pageUrl('/tools'), lastModified: siteLastModified, changeFrequency: 'weekly', priority: 0.9 });

  PROBLEM_PAGES.forEach((page) => add({
    url: pageUrl(`/fix/${page.slug}`),
    lastModified: siteLastModified,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  // Blog Posts
  const posts = getAllPosts();
  posts.forEach((post) => {
    add({
      url: pageUrl(`/blog/${post.slug}`),
      lastModified: Number.isNaN(new Date(post.dateModified).getTime()) ? siteLastModified : new Date(post.dateModified),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  });
  
  // Landing Pages (Programmatic SEO)
  LANDING_PAGES.filter(isLandingPageIndexable).forEach((page) => {
    add({
      url: pageUrl(`/tool/${page.slug}`),
      lastModified: siteLastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  });

  return Array.from(routes.values());
}
