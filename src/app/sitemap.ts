import { MetadataRoute } from 'next';
import { TOOLS } from '@/lib/registry';
import { isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { getAllPosts } from '@/lib/blog';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://happycsv.com';
  const pageUrl = (path: string) => `${baseUrl}${path === '/' ? '/' : `${path}/`}`;
  // Keep generated timestamps stable. A changing timestamp on every build makes
  // crawlers repeatedly re-evaluate unchanged pages.
  const siteLastModified = new Date('2026-08-10T00:00:00.000Z');
  const routes = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (entry: MetadataRoute.Sitemap[number]) => routes.set(entry.url, entry);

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

  ['/about', '/contact', '/security', '/privacy', '/changelog', '/guides', '/architecture', '/supported-browsers', '/authors/chieyine-nelson'].forEach((path) => {
    add({
      url: pageUrl(path),
      lastModified: siteLastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    });
  });

  // Blog Posts
  const posts = getAllPosts();
  posts.forEach((post) => {
    add({
      url: pageUrl(`/blog/${post.slug}`),
      lastModified: Number.isNaN(new Date(post.date).getTime()) ? siteLastModified : new Date(post.date),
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
