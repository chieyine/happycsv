const BRAND = 'HappyCSV';
/** Google shows roughly 60 characters of a title before cutting it off. */
const VISIBLE = 60;

/**
 * Adds " | HappyCSV" when it fits in what Google shows, and leaves it off when
 * it would only be cut away (Google shows the site name separately anyway).
 * Titles that already name the brand are trimmed back the same way.
 */
export function pageTitle(raw: string): string {
  const base = raw.replace(/\s*[|—–-]\s*HappyCSV\s*$/i, '').trim();
  if (/HappyCSV/i.test(base)) return base;
  const branded = `${base} | ${BRAND}`;
  return branded.length <= VISIBLE ? branded : base;
}
