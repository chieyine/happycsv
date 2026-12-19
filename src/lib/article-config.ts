export const ARTICLE_TOPICS = {
  repair: { label: 'Fix CSV errors', slugs: ['diagnose-csv-file-errors','csv-wont-open-excel','fix-csv-encoding-issues','fix-csv-parsing-errors','repair-broken-csv-files','csv-delimiters-explained'] },
  clean: { label: 'Clean and validate', slugs: ['how-to-clean-csv-data','remove-duplicates-csv','find-fuzzy-duplicates','compare-two-csv-files','find-and-replace-in-csv','anonymize-csv-data'] },
  reshape: { label: 'Merge, split, and reshape', slugs: ['merge-multiple-csv-files','merge-csv-different-headers','merge-csv-order-by-date','merge-mailchimp-exports','how-to-join-csv-files-by-column','split-large-csv-files','transpose-csv-data','facebook-lead-reports'] },
  spreadsheets: { label: 'Excel and spreadsheets', slugs: ['excel-changes-numbers','convert-excel-to-csv','excel-vs-csv','csv-vs-xlsx-vs-txt','csv-file-size-limits','how-to-open-csv-files','how-to-create-csv-file','what-is-csv-file','online-vs-desktop-vs-browser-csv-tools','do-online-csv-tools-upload-your-file'] },
  developer: { label: 'Conversions and development', slugs: ['convert-json-to-csv','csv-to-json','convert-csv-to-ndjson','convert-csv-to-parquet','convert-csv-to-sqlite','convert-csv-to-geojson','convert-csv-to-ics-calendar','convert-csv-to-vcf','generate-sql-insert-from-csv','import-csv-database','prepare-csv-for-pandas'] },
  business: { label: 'Business imports', slugs: ['shopify-product-csv','import-products-woocommerce','import-transactions-quickbooks','import-csv-to-hubspot','import-csv-to-salesforce','clean-email-lists'] },
} as const;

type TopicKey = keyof typeof ARTICLE_TOPICS;

const TOOL_BY_SLUG: Record<string, string> = {
  'diagnose-csv-file-errors': 'csv-diagnostic', 'csv-wont-open-excel': 'csv-to-excel', 'fix-csv-encoding-issues': 'fix-encoding', 'fix-csv-parsing-errors': 'repair-csv', 'repair-broken-csv-files': 'repair-csv', 'csv-delimiters-explained': 'change-csv-delimiter',
  'how-to-clean-csv-data': 'trim-whitespace', 'remove-duplicates-csv': 'remove-duplicates', 'find-fuzzy-duplicates': 'fuzzy-duplicates', 'compare-two-csv-files': 'compare-files', 'find-and-replace-in-csv': 'find-replace', 'anonymize-csv-data': 'anonymize-data',
  'merge-multiple-csv-files': 'merge-csv', 'merge-csv-different-headers': 'merge-csv', 'merge-csv-order-by-date': 'merge-csv', 'merge-mailchimp-exports': 'merge-csv', 'how-to-join-csv-files-by-column': 'join-csv', 'split-large-csv-files': 'split-large-file', 'transpose-csv-data': 'transpose-csv', 'facebook-lead-reports': 'merge-csv',
  'excel-changes-numbers': 'csv-to-excel', 'convert-excel-to-csv': 'excel-to-csv', 'excel-vs-csv': 'csv-to-excel', 'csv-vs-xlsx-vs-txt': 'csv-to-excel', 'csv-file-size-limits': 'split-large-file', 'how-to-open-csv-files': 'csv-viewer', 'how-to-create-csv-file': 'csv-editor', 'what-is-csv-file': 'csv-viewer',
  'convert-json-to-csv': 'json-to-csv', 'csv-to-json': 'csv-to-json', 'convert-csv-to-ndjson': 'csv-to-ndjson', 'convert-csv-to-parquet': 'csv-to-parquet', 'convert-csv-to-sqlite': 'csv-to-sqlite', 'convert-csv-to-geojson': 'csv-to-geojson', 'convert-csv-to-ics-calendar': 'csv-to-ics', 'convert-csv-to-vcf': 'csv-to-vcf', 'generate-sql-insert-from-csv': 'csv-to-sql', 'import-csv-database': 'csv-to-sql', 'prepare-csv-for-pandas': 'csv-fix-headers',
  'shopify-product-csv': 'csv-editor', 'import-products-woocommerce': 'csv-editor', 'import-transactions-quickbooks': 'standardize-dates', 'import-csv-to-hubspot': 'csv-fix-headers', 'import-csv-to-salesforce': 'csv-fix-headers', 'clean-email-lists': 'remove-duplicates',
  'do-online-csv-tools-upload-your-file': 'csv-viewer', 'online-vs-desktop-vs-browser-csv-tools': 'csv-viewer',
};

export function getArticleTopic(slug: string): TopicKey | null {
  return (Object.entries(ARTICLE_TOPICS).find(([, topic]) => (topic.slugs as readonly string[]).includes(slug))?.[0] as TopicKey | undefined) ?? null;
}

export function getArticleTool(slug: string) {
  return TOOL_BY_SLUG[slug] ?? null;
}
