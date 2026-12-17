import { getAllPosts } from '@/lib/blog';
import { LANDING_PAGES, isLandingPageIndexable } from '@/lib/landing-pages';
import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { TOOLS, type ToolCategory } from '@/lib/registry';
import { PROCESSING_LIMITS } from '@/lib/tools/spec';

export const dynamic = 'force-static';

const SITE = 'https://happycsv.com';
const CATEGORY_ORDER: ToolCategory[] = ['Convert', 'Edit & Clean', 'Organize', 'Optimize & Repair', 'Data Analysis', 'Security', 'Developer', 'Productivity'];

/** One line of Markdown: keeps link text and descriptions on a single line. */
const line = (title: string, path: string, description?: string) =>
  `- [${title.replace(/[[\]]/g, '')}](${SITE}${path}/)${description ? `: ${description.replace(/\s+/g, ' ').trim()}` : ''}`;

/**
 * llms.txt (https://llmstxt.org): a plain-Markdown map of the site for AI
 * assistants and answer engines, built from the same records as the pages.
 */
export function GET() {
  const posts = getAllPosts();
  const sections: string[] = [
    '# HappyCSV',
    '',
    `> Free browser tools for CSV, Excel, JSON and related data files: ${TOOLS.length} tools to clean, convert, combine, split, check and protect spreadsheets. Every tool runs locally in the browser tab, so files are never uploaded to a server, and no account is needed.`,
    '',
    'Key facts:',
    '',
    '- Processing happens in a Web Worker inside the browser; the result is saved straight to the user\'s device.',
    `- Limits: ${PROCESSING_LIMITS}`,
    '- Batch tools accept up to 50 files (500 MB combined) and return a ZIP archive.',
    '- The source code is public: https://github.com/chieyine/happycsv',
    '- Built and written by Chieyine Nelson: https://happycsv.com/authors/chieyine-nelson/',
    '',
    '## About',
    '',
    line('About HappyCSV', '/about', 'Who builds HappyCSV, how files stay private and what the tools cannot do.'),
    line('How it works', '/architecture', 'The in-browser processing architecture.'),
    line('Security', '/security'),
    line('Privacy policy', '/privacy'),
    line('All tools', '/tools', 'Every tool, grouped by job.'),
  ];

  for (const category of CATEGORY_ORDER) {
    const tools = TOOLS.filter((tool) => tool.category === category);
    if (!tools.length) continue;
    sections.push('', `## Tools: ${category}`, '', ...tools.map((tool) => line(tool.title, `/tool/${tool.slug}`, tool.description)));
  }

  const workflows = LANDING_PAGES.filter(isLandingPageIndexable);
  if (workflows.length) {
    sections.push('', '## Workflows', '', ...workflows.map((page) => line(page.seo.h1Title, `/tool/${page.slug}`, page.seo.metaDescription)));
  }

  sections.push('', '## Error fixes', '', ...PROBLEM_PAGES.map((page) => line(page.title, `/fix/${page.slug}`, page.description)));
  sections.push('', '## Guides', '', ...posts.map((post) => line(post.title, `/blog/${post.slug}`, post.description)));

  return new Response(sections.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
