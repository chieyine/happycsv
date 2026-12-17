import { getAllPosts } from '@/lib/blog';
import CONTENT_DATES from '@/lib/content-dates.json';
import { contentFingerprints, STATIC_PAGES } from '@/lib/content-fingerprints';
import { isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { TOOLS } from '@/lib/registry';
import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://happycsv.com';
  const pageUrl = (path: string) => `${baseUrl}${path === '/' ? '/' : `${path}/`}`;
  // Each page's date is when its own content last changed (content-dates.json,
  // kept current by `npm run dates:sync`). A page whose content changed without a
  // recorded date falls back to the build date, which is when it went live.
  const buildDate = new Date();
  const fingerprints = contentFingerprints();
  const recorded = CONTENT_DATES.pages as Record<string, { hash: string; date: string }>;
  const contentDate = (route: string): Date => {
    const entry = recorded[route];
    return entry && entry.hash === fingerprints[route] ? new Date(`${entry.date}T00:00:00.000Z`) : buildDate;
  };
  const latest = (dates: Date[]) => new Date(Math.max(...dates.map((date) => date.getTime())));
  const posts = getAllPosts();
  const postDate = (post: (typeof posts)[number]) => Number.isNaN(new Date(post.dateModified).getTime()) ? contentDate('/about') : new Date(post.dateModified);
  const toolDates = TOOLS.map((tool) => contentDate(`/tool/${tool.slug}`));
  const fixDates = PROBLEM_PAGES.map((page) => contentDate(`/fix/${page.slug}`));
  const landingDates = LANDING_PAGES.filter(isLandingPageIndexable).map((page) => contentDate(`/tool/${page.slug}`));
  const postDates = posts.map(postDate);
  const routes = new Map<string, MetadataRoute.Sitemap[number]>();
  // Keep the highest-priority entry when two sources produce the same URL
  // (e.g. a slug that is both a registered tool and an indexable landing page).
  const add = (entry: MetadataRoute.Sitemap[number]) => {
    const existing = routes.get(entry.url);
    if (!existing || (entry.priority ?? 0) > (existing.priority ?? 0)) routes.set(entry.url, entry);
  };

  add({
    url: pageUrl('/'),
    lastModified: latest([...toolDates, ...fixDates, ...postDates]),
    changeFrequency: 'weekly',
    priority: 1.0,
  });

  // All tool pages
  TOOLS.forEach((tool) => {
    add({
      url: pageUrl(`/tool/${tool.slug}`),
      lastModified: contentDate(`/tool/${tool.slug}`),
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  });

  // Blog Index
  add({
    url: pageUrl('/blog'),
    lastModified: latest(postDates),
    changeFrequency: 'weekly',
    priority: 0.8,
  });

  STATIC_PAGES.forEach((path) => {
    add({
      url: pageUrl(path),
      lastModified: contentDate(path),
      changeFrequency: 'yearly',
      priority: 0.4,
    });
  });

  add({ url: pageUrl('/guides'), lastModified: latest([...toolDates, ...landingDates]), changeFrequency: 'monthly', priority: 0.7 });
  add({ url: pageUrl('/fix'), lastModified: latest(fixDates), changeFrequency: 'monthly', priority: 0.8 });
  add({ url: pageUrl('/tools'), lastModified: latest(toolDates), changeFrequency: 'weekly', priority: 0.9 });

  PROBLEM_PAGES.forEach((page) => add({
    url: pageUrl(`/fix/${page.slug}`),
    lastModified: contentDate(`/fix/${page.slug}`),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  // Blog Posts
  posts.forEach((post) => {
    add({
      url: pageUrl(`/blog/${post.slug}`),
      lastModified: postDate(post),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  });
  
  // Landing Pages (Programmatic SEO)
  LANDING_PAGES.filter(isLandingPageIndexable).forEach((page) => {
    add({
      url: pageUrl(`/tool/${page.slug}`),
      lastModified: contentDate(`/tool/${page.slug}`),
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  });

  return Array.from(routes.values());
}
