export function slugifyHeading(text: string): string {
  const slug = text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return slug || 'section';
}

export function createHeadingIdGenerator() {
  const counts = new Map<string, number>();
  return (text: string): string => {
    const base = slugifyHeading(text);
    const count = (counts.get(base) || 0) + 1;
    counts.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };
}

export function extractMarkdownHeadings(content: string) {
  const nextId = createHeadingIdGenerator();
  const headingRegex = /^(#{2,3})\s+(.+?)\s*#*$/gm;
  return Array.from(content.matchAll(headingRegex)).map((match) => {
    const text = match[2].trim();
    return { level: match[1].length, text, id: nextId(text) };
  });
}
