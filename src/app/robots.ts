import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/private/'],
    },
    host: 'https://happycsv.com',
    sitemap: 'https://happycsv.com/sitemap.xml',
  };
}
