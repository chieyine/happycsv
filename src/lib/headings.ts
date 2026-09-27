import type { Root, RootContent } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

export interface ArticleHeading { level: number; text: string; id: string; offset?: number }
export function slugifyHeading(text: string): string {
  return text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '') || 'section';
}
export function createHeadingIdGenerator() {
  const used = new Set<string>();
  return (text: string): string => {
    const base = slugifyHeading(text); let id = base; let suffix = 2;
    while (used.has(id)) id = `${base}-${suffix++}`;
    used.add(id); return id;
  };
}
function plainText(node: RootContent): string {
  if ('value' in node) return node.value;
  if (node.type === 'image' || node.type === 'imageReference') return node.alt || '';
  return 'children' in node ? node.children.map(child => plainText(child)).join('') : '';
}
/** Use the same Markdown grammar as the article renderer, including setext headings. */
export function extractMarkdownHeadings(content: string): ArticleHeading[] {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(content);
  const nextId = createHeadingIdGenerator();
  const headings: ArticleHeading[] = [];
  visit(tree, 'heading', node => {
    if (node.depth !== 2 && node.depth !== 3) return;
    const text = plainText(node);
    headings.push({ level: node.depth, text, id: nextId(text), offset: node.position?.start.offset });
  });
  return headings;
}
/** Apply the already-generated IDs; rendering never creates a second slug sequence. */
export function remarkHeadingIds(headings: ArticleHeading[]) {
  const ids = new Map(headings.map(heading => [heading.offset, heading.id]));
  return (tree: Root) => {
    visit(tree, 'heading', node => {
      const id = ids.get(node.position?.start.offset);
      if (id) node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
    });
  };
}
