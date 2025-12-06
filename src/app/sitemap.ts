import { MetadataRoute } from 'next';
import { TOOLS } from '@/lib/registry';
import { LANDING_PAGES } from '@/lib/landing-pages';
import { getAllPosts } from '@/lib/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://happycsv.com';
  
  // Homepage
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];

  // All tool pages
  TOOLS.forEach((tool) => {
    routes.push({
      url: `${baseUrl}/tool/${tool.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  });

  // Blog Index
  routes.push({
    url: `${baseUrl}/blog`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  });

  // Blog Posts
  const posts = getAllPosts();
  posts.forEach((post) => {
    routes.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  });
  
  // Landing Pages (Programmatic SEO)
  LANDING_PAGES.forEach((page) => {
    routes.push({
      url: `${baseUrl}/tool/${page.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  });

  return routes;
}
