export function slugifyHeading(text: string): string {
  const slug = text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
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
  // Skip fenced code blocks so "## comments" inside examples never become
  // phantom TOC entries whose anchors do not exist in the rendered DOM.
  const lines = content.split(/\r?\n/);
  let fence: { char: string; length: number } | null = null;
  const headings: Array<{ level: number; text: string; id: string }> = [];
  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const char = fenceMatch[1][0];
      const length = fenceMatch[1].length;
      if (!fence) {
        fence = { char, length };
      } else if (char === fence.char && length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (fence) continue;
    const headingMatch = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!headingMatch) continue;
    const text = headingMatch[2].trim();
    headings.push({ level: headingMatch[1].length, text, id: nextId(text) });
  }
  return headings;
}
