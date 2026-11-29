import { getAllPosts } from '@/lib/blog';

export const dynamic = 'force-static';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET() {
  const posts = getAllPosts();
  const siteUrl = 'https://happycsv.com';
  const latestBuildDate = posts[0]?.dateModified
    ? new Date(posts[0].dateModified).toUTCString()
    : new Date('2026-11-29T00:00:00.000Z').toUTCString();

  const itemsXml = posts
    .map((post) => {
      const link = `${siteUrl}/blog/${post.slug}/`;
      const pubDate = new Date(post.dateModified || post.datePublished).toUTCString();
      return [
        '    <item>',
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(post.description)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>HappyCSV Journal - CSV, Excel &amp; Data Guides</title>',
    `    <link>${siteUrl}/blog/</link>`,
    '    <description>Practical guides on sorting out broken CSV files, fixing Excel encoding errors, converting formats, and cleaning exports locally.</description>',
    '    <language>en-us</language>',
    `    <lastBuildDate>${escapeXml(latestBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
