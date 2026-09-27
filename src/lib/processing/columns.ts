/** Allocate names once per table so every row uses the same collision policy. */
export function uniqueColumnName(requested: string, used: Set<string>): string {
  const base = requested || 'column';
  let name = base;
  let suffix = 2;
  while (used.has(name)) name = `${base}_${suffix++}`;
  used.add(name);
  return name;
}
export function generatedColumns(headers: string[], requested: string[]): string[] {
  const used = new Set(headers);
  return requested.map((name) => uniqueColumnName(name, used));
}
