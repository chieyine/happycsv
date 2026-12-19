import fs from 'fs';
import matter from 'gray-matter';
import path from 'path';

const BLOG_DIR = path.join(process.cwd(), 'blog');

export interface BlogPost {
  slug: string;
  title: string;
  /** Shorter title for search results when the headline is too long to show in full. */
  seoTitle?: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: string;
  content: string;
  keywords?: string;
  readTime?: number; // Estimated reading time in minutes
}

// Calculate estimated reading time based on word count
function calculateReadTime(content: string): number {
  const wordsPerMinute = 200; // Average reading speed
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const minutes = Math.ceil(words / wordsPerMinute);
  return Math.max(1, minutes); // Minimum 1 minute
}

function normalizeDate(value: unknown): string {
  if (!value) throw new Error('Missing publication date');
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid publication date: ${String(value)}`);
  return date.toISOString();
}

function requiredFrontmatter(value: unknown, field: string, slug: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Blog post "${slug}" is missing required ${field} frontmatter.`);
  }
  return value.trim();
}

function parsePost(slug: string, fileContents: string): BlogPost {
  const { data, content } = matter(fileContents);
  const title = requiredFrontmatter(data.title, 'title', slug);
  // The page template renders the frontmatter title as its single H1. Blog
  // source files historically repeat a shorter H1 at the start of the body.
  const body = content.replace(/^\s*#\s+.+?\r?\n+/, '');
  return {
    slug,
    title,
    seoTitle: typeof data.seoTitle === 'string' && data.seoTitle.trim() ? data.seoTitle.trim() : undefined,
    description: requiredFrontmatter(data.description, 'description', slug),
    datePublished: normalizeDate(data.datePublished ?? data.date),
    dateModified: normalizeDate(data.dateModified ?? data.datePublished ?? data.date),
    author: requiredFrontmatter(data.author, 'author', slug),
    keywords: typeof data.keywords === 'string' ? data.keywords.trim() : '',
    content: body,
    readTime: calculateReadTime(body),
  };
}

export function getAllPosts(): BlogPost[] {
  // Ensure blog directory exists
  if (!fs.existsSync(BLOG_DIR)) {
    return [];
  }

  const files = fs.readdirSync(BLOG_DIR);
  
  const posts = files
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const slug = file.replace('.md', '');
      const fullPath = path.join(BLOG_DIR, file);
      try {
        const fileContents = fs.readFileSync(fullPath, 'utf8');
        const post = parsePost(slug, fileContents);
        return [post];
      } catch (error) {
        // Fail loudly: silently dropping a post removes it from the build, sitemap and RSS while old links 404.
        throw new Error(`[blog] Invalid post "${slug}": ${error instanceof Error ? error.message : String(error)}`);
      }
    });

  // Sort by date descending
  return posts.sort((a, b) => (new Date(b.dateModified).getTime() - new Date(a.dateModified).getTime()));
}

export function getPostBySlug(slug: string): BlogPost | null {
  try {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) return null;
    const fullPath = path.resolve(BLOG_DIR, `${slug}.md`);
    const relative = path.relative(BLOG_DIR, fullPath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) return null;
    
    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, 'utf8');
    return parsePost(slug, fileContents);
  } catch {
    return null;
  }
}
