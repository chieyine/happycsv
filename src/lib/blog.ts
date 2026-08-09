import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'blog');

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  content: string;
  keywords?: string;
  readTime?: number; // Estimated reading time in minutes
}

// Calculate estimated reading time based on word count
function calculateReadTime(content: string): number {
  const wordsPerMinute = 200; // Average reading speed
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return Math.max(1, minutes); // Minimum 1 minute
}

function normalizeDate(value: unknown): string {
  if (!value) return new Date(0).toISOString();
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

export function getAllPosts(): BlogPost[] {
  // Ensure blog directory exists
  if (!fs.existsSync(BLOG_DIR)) {
    return [];
  }

  const files = fs.readdirSync(BLOG_DIR);
  
  const posts = files
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const slug = file.replace('.md', '');
      const fullPath = path.join(BLOG_DIR, file);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(fileContents);

      return {
        slug,
        title: data.title || 'Untitled',
        description: data.description || '',
        // Keep generated metadata deterministic when a post has no/invalid date.
        date: normalizeDate(data.date),
        author: data.author || 'Chieyine Nelson',
        keywords: data.keywords || '',
        content,
        readTime: calculateReadTime(content),
      };
    });

  // Sort by date descending
  return posts.sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));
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
    const { data, content } = matter(fileContents);

    return {
      slug,
      title: data.title || 'Untitled',
      description: data.description || '',
      date: normalizeDate(data.date),
      author: data.author || 'Chieyine Nelson',
      keywords: data.keywords || '',
      content,
      readTime: calculateReadTime(content),
    };
  } catch (error) {
    return null;
  }
}
