import { TOOLS, type ToolConfig } from '@/lib/registry';
import { getToolSEO } from '@/lib/seo-content';

/** The slim shape a client needs to offer "continue with" links without shipping the registry. */
export type NextTool = Pick<ToolConfig, 'slug' | 'title' | 'accepts'>;

const RELATED_TOOL_SLUGS: Partial<Record<ToolConfig['action'], string[]>> = {
  MERGE: ['excel-to-csv', 'split-large-file', 'remove-duplicates'],
  EXCEL_TO_CSV: ['merge-csv', 'csv-to-json', 'split-large-file'],
  CSV_TO_EXCEL: ['merge-csv', 'excel-to-csv', 'csv-to-json'],
  CSV_TO_JSON: ['json-to-csv', 'csv-to-excel', 'csv-to-sql'],
  CSV_TO_SQL: ['sql-create-table', 'sql-update', 'sql-delete'],
  DEDUPE: ['remove-empty-rows', 'validate-csv', 'data-profiler'],
  REMOVE_EMPTY_ROWS: ['remove-empty-columns', 'validate-csv', 'data-profiler'],
  VALIDATE_CSV: ['repair-csv', 'fix-encoding', 'quality-score'],
  DATA_PROFILE: ['column-statistics', 'quality-score', 'missing-values'],
  PDF_TO_CSV: ['excel-to-csv', 'csv-to-json', 'validate-csv'],
  JOIN: ['merge-csv', 'compare-files', 'data-profiler'],
  CSV_DIAGNOSTIC: ['repair-csv', 'fix-encoding', 'validate-csv'],
  CSV_TO_VCF: ['vcf-to-csv', 'remove-duplicates', 'anonymize-data'],
  VCF_TO_CSV: ['csv-to-vcf', 'validate-csv', 'remove-duplicates'],
  CSV_TO_NDJSON: ['ndjson-to-csv', 'csv-to-json', 'csv-to-sql'],
  NDJSON_TO_CSV: ['csv-to-ndjson', 'json-to-csv', 'validate-csv'],
  CSV_TO_GEOJSON: ['geojson-to-csv', 'csv-viewer', 'csv-diagnostic'],
  GEOJSON_TO_CSV: ['csv-to-geojson', 'csv-viewer', 'csv-diagnostic'],
  CSV_TO_ICS: ['ics-to-csv', 'csv-viewer', 'csv-diagnostic'],
  ICS_TO_CSV: ['csv-to-ics', 'csv-viewer', 'csv-diagnostic'],
  CSV_TO_SQLITE: ['csv-to-sql', 'csv-to-json', 'csv-diagnostic'],
  CSV_TO_PARQUET: ['parquet-to-csv', 'csv-to-ndjson', 'csv-to-sqlite'],
  PARQUET_TO_CSV: ['csv-to-parquet', 'csv-viewer', 'csv-diagnostic'],
  CSV_TO_SCHEMA: ['csv-diagnostic', 'csv-to-json', 'validate-csv'],
  FORMULA_SCAN: ['csv-to-excel', 'csv-diagnostic', 'csv-viewer'],
  CSV_REDELIMITER: ['csv-diagnostic', 'repair-csv', 'change-csv-delimiter'],
  CSV_STATS: ['csv-diagnostic', 'csv-viewer', 'data-profiler'],
  CSV_UNIQUE_VALUES: ['csv-stats', 'csv-diagnostic', 'csv-editor'],
  CSV_FIX_HEADERS: ['csv-diagnostic', 'csv-duplicate-columns', 'csv-viewer'],
  CSV_DUPLICATE_COLUMNS: ['csv-fix-headers', 'csv-diagnostic', 'csv-viewer'],
};

/** Resolved on the server so tool pages do not bundle every SEO profile. */
export function getNextTools(tool: ToolConfig, limit = 3): NextTool[] {
  const slugs = RELATED_TOOL_SLUGS[tool.action]?.length ? RELATED_TOOL_SLUGS[tool.action]! : getToolSEO(tool.slug)?.relatedTools || [];
  return slugs
    .map((slug) => TOOLS.find((candidate) => candidate.slug === slug))
    .filter((candidate): candidate is ToolConfig => Boolean(candidate) && candidate!.slug !== tool.slug)
    .slice(0, limit)
    .map(({ slug, title, accepts }) => ({ slug, title, accepts }));
}
