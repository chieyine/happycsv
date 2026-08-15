import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const errors = [];
const warnings = [];
const blogDir = path.join(root, 'blog');
const blogFiles = fs.readdirSync(blogDir).filter((file) => file.endsWith('.md'));
const blogSlugs = new Set(blogFiles.map((file) => file.replace(/\.md$/, '')));
const registry = fs.readFileSync(path.join(root, 'src/lib/registry.ts'), 'utf8');
const toolSlugs = new Set([...registry.matchAll(/\bslug:\s*["']([^"']+)["']/g)].map((match) => match[1]));
const landingSource = fs.readFileSync(path.join(root, 'src/lib/landing-pages.ts'), 'utf8');
for (const match of landingSource.matchAll(/\n\s{4}slug:\s*'([^']+)'/g)) toolSlugs.add(match[1]);
const problemSource = [
  fs.readFileSync(path.join(root, 'src/lib/problem-pages.ts'), 'utf8'),
  fs.readFileSync(path.join(root, 'src/lib/problem-pages-batch-two.ts'), 'utf8'),
  fs.readFileSync(path.join(root, 'src/lib/problem-pages-batch-three.ts'), 'utf8'),
  fs.readFileSync(path.join(root, 'src/lib/problem-pages-batch-four.ts'), 'utf8'),
  fs.readFileSync(path.join(root, 'src/lib/problem-pages-batch-five.ts'), 'utf8'),
].join('\n');
const problemSlugs = new Set([...problemSource.matchAll(/\n\s{4}slug:\s*'([^']+)'/g)].map((match) => match[1]));
const redirects = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).redirects ?? [];
const redirectSources = new Set(redirects.map((redirect) => redirect.source.replace(/\/$/, '')));
const knownStatic = new Set(['/', '/about', '/architecture', '/blog', '/changelog', '/contact', '/fix', '/guides', '/privacy', '/security', '/supported-browsers', '/authors/chieyine-nelson', '/authors/happycsv-team']);

function routeExists(raw) {
  const pathname = raw.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  if (knownStatic.has(pathname)) return true;
  if (pathname.startsWith('/blog/')) return blogSlugs.has(pathname.slice(6)) || redirectSources.has(pathname);
  if (pathname.startsWith('/tool/')) return toolSlugs.has(pathname.slice(6));
  if (pathname.startsWith('/fix/')) return problemSlugs.has(pathname.slice(5));
  if (pathname.startsWith('/samples/')) return fs.existsSync(path.join(root, 'public', pathname));
  return false;
}

const titles = new Map();
const descriptions = new Map();
for (const file of blogFiles) {
  const slug = file.replace(/\.md$/, '');
  const source = fs.readFileSync(path.join(blogDir, file), 'utf8');
  const { data, content } = matter(source);
  for (const field of ['title', 'description', 'author', 'datePublished', 'dateModified']) {
    if (!data[field]) errors.push(`${file}: missing ${field}`);
  }
  const published = new Date(data.datePublished);
  const modified = new Date(data.dateModified);
  if (Number.isNaN(published.getTime()) || Number.isNaN(modified.getTime())) errors.push(`${file}: invalid publication date`);
  else if (modified < published) errors.push(`${file}: dateModified precedes datePublished`);
  const words = content.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  if (words < 600) errors.push(`${file}: thin article (${words} words)`);
  if (typeof data.description === 'string' && (data.description.length < 80 || data.description.length > 165)) warnings.push(`${file}: description length ${data.description.length}`);
  if (titles.has(data.title)) errors.push(`${file}: duplicate title also used by ${titles.get(data.title)}`); else titles.set(data.title, file);
  if (descriptions.has(data.description)) errors.push(`${file}: duplicate description also used by ${descriptions.get(data.description)}`); else descriptions.set(data.description, file);
  for (const match of content.matchAll(/\[[^\]]+\]\((\/[^)\s]+)\)/g)) {
    if (!routeExists(match[1])) errors.push(`${file}: broken internal link ${match[1]}`);
  }
  if (/\b(in today'?s (?:digital )?landscape|delve into|game[- ]changer|unlock the power|in conclusion|whether you'?re a|seamlessly)\b/i.test(content)) {
    warnings.push(`${file}: contains a stock-writing phrase worth reviewing`);
  }
  const prose = content.replace(/```[\s\S]*?```/g, '');
  if ((prose.match(/^# /gm) ?? []).length > 1) errors.push(`${file}: more than one body H1`);
  if (!slug.match(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)) errors.push(`${file}: unsafe slug`);
}

const redirectMap = new Map(redirects.map((redirect) => [redirect.source.replace(/\/$/, ''), redirect.destination.replace(/\/$/, '')]));
for (const redirect of redirects) {
  const source = redirect.source.replace(/\/$/, '');
  const destination = redirect.destination.replace(/\/$/, '') || '/';
  if (!redirect.permanent) warnings.push(`${source}: redirect is not permanent`);
  if (!routeExists(destination)) errors.push(`${source}: redirect target does not exist: ${destination}`);
  if (redirectMap.has(destination)) errors.push(`${source}: redirect chain through ${destination}`);
}
for (const file of fs.readdirSync(blogDir, { withFileTypes: true })) {
  if (!file.isFile()) continue;
}
const deletedBlogFiles = [...redirectSources].filter((source) => source.startsWith('/blog/'));
for (const source of deletedBlogFiles) {
  if (blogSlugs.has(source.slice(6))) warnings.push(`${source}: redirects an article that still exists`);
}

try {
  const diff = execFileSync('git', ['diff', '--name-status', '--', 'blog'], { cwd: root, encoding: 'utf8' });
  for (const line of diff.split('\n')) {
    const match = line.match(/^D\s+blog\/(.+)\.md$/);
    if (match && !redirectSources.has(`/blog/${match[1]}`)) errors.push(`deleted article lacks redirect: /blog/${match[1]}`);
  }
} catch {
  warnings.push('could not compare deleted articles with redirect rules');
}

const sitemapPath = path.join(root, '.next/server/app/sitemap.xml.body');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const slug of blogSlugs) if (!sitemap.includes(`/blog/${slug}/`)) errors.push(`sitemap: missing blog/${slug}`);
  for (const slug of problemSlugs) if (!sitemap.includes(`/fix/${slug}/`)) errors.push(`sitemap: missing fix/${slug}`);
}

const renderedRoot = path.join(root, '.next/server/app');
if (fs.existsSync(renderedRoot)) {
  const renderedFiles = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(fullPath);
      else if (entry.name.endsWith('.html')) renderedFiles.push(fullPath);
    }
  };
  visit(renderedRoot);
  for (const file of renderedFiles) {
    const relative = path.relative(renderedRoot, file);
    if (relative.startsWith('_')) continue;
    const html = fs.readFileSync(file, 'utf8');
    const h1Count = (html.match(/<h1\b/g) ?? []).length;
    if (h1Count !== 1 && !relative.startsWith('_not-found')) errors.push(`rendered ${relative}: expected one H1, found ${h1Count}`);
    if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`rendered ${relative}: missing title`);
    if (!/<meta name="description" content="[^"]+"/.test(html)) errors.push(`rendered ${relative}: missing description`);
    if (!/<link rel="canonical" href="https:\/\/happycsv\.com\//.test(html)) errors.push(`rendered ${relative}: missing absolute canonical`);
    if (!/<main\b/.test(html)) errors.push(`rendered ${relative}: missing main landmark`);
    if (!/href="#main-content"/.test(html)) errors.push(`rendered ${relative}: missing skip link`);
  }
}

console.warn(`Audited ${blogFiles.length} articles, ${toolSlugs.size} tool routes, ${problemSlugs.size} problem pages, and ${redirects.length} redirects.`);
for (const warning of warnings) console.warn(`WARN ${warning}`);
for (const error of errors) console.error(`ERROR ${error}`);
if (errors.length) process.exit(1);
console.warn(`SEO audit passed with ${warnings.length} review warning(s).`);
