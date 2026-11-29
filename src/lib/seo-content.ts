import { getTool, TOOLS } from './registry';
import { getToolGuidance } from './tool-guidance';
import { TOOL_SEO_PROFILES } from './tool-seo-profiles';
import { capabilities, PROCESSING_LIMITS } from './tools/spec';

export interface ToolSEO {
  seoTitle?: string;
  h1Title: string;
  metaDescription: string;
  bestFor?: string;
  workflowContext?: string;
  howToHeading?: string;
  howToSteps: string[];
  whyPoints: string[];
  checklistTitle?: string;
  checklistItems?: string[];
  commonPitfalls?: Array<{ issue: string; fix: string }>;
  faqs: { question: string; answer: string }[];
  hasUniqueFaqs?: boolean;
  relatedTools: string[];
  relatedArticles?: string[];
}
const RELATED: Record<string, { relatedTools?: string[]; relatedArticles?: string[] }> = {
  "merge-csv": {"relatedTools":["split-large-file","smart-split"],"relatedArticles":["merge-multiple-csv-files","merge-csv-different-headers","merge-csv-order-by-date"]},
  "split-large-file": {"relatedTools":["merge-csv","split-by-column"],"relatedArticles":["split-large-csv-files"]},
  "remove-duplicates": {"relatedArticles":["remove-duplicates-csv"],"relatedTools":["merge-csv","compare-files","trim-whitespace"]},
  "find-replace": {"relatedTools":["case-converter","trim-whitespace"],"relatedArticles":["find-and-replace-in-csv","how-to-clean-csv-data"]},
  "excel-to-csv": {"relatedTools":["csv-to-excel","json-to-csv","merge-csv"],"relatedArticles":["convert-excel-to-csv","excel-vs-csv"]},
  "csv-to-excel": {"relatedTools":["excel-to-csv","merge-csv","json-to-csv"],"relatedArticles":["csv-wont-open-excel","excel-changes-numbers","convert-excel-to-csv","excel-vs-csv"]},
  "transpose-csv": {"relatedTools":["merge-csv","split-by-column","column-manager"],"relatedArticles":["transpose-csv-data"]},
  "remove-empty-rows": {"relatedTools":["trim-whitespace","remove-duplicates","repair-csv"],"relatedArticles":["how-to-clean-csv-data","remove-duplicates-csv"]},
  "split-by-column": {"relatedArticles":["split-large-csv-files"],"relatedTools":["split-large-file","merge-csv","smart-split"]},
  "compare-files": {"relatedArticles":["compare-two-csv-files"],"relatedTools":["merge-csv","remove-duplicates","find-replace"]},
  "csv-to-json": {"relatedTools":["json-to-csv","excel-to-csv"],"relatedArticles":["csv-to-json","convert-json-to-csv","convert-csv-to-ndjson"]},
  "json-to-csv": {"relatedTools":["csv-to-json","excel-to-csv"],"relatedArticles":["convert-json-to-csv"]},
  "csv-to-sql": {"relatedTools":["json-to-csv","csv-to-json"],"relatedArticles":["generate-sql-insert-from-csv","import-csv-database"]},
  "case-converter": {"relatedArticles":["how-to-clean-csv-data"],"relatedTools":["trim-whitespace","find-replace","column-manager"]},
  "trim-whitespace": {"relatedTools":["case-converter","find-replace"],"relatedArticles":["how-to-clean-csv-data"]},
  "standardize-dates": {"relatedArticles":["import-transactions-quickbooks"],"relatedTools":["trim-whitespace","find-replace","repair-csv"]},
  "column-manager": {"relatedTools":["find-replace","case-converter"],"relatedArticles":["how-to-clean-csv-data","remove-duplicates-csv"]},
  "repair-csv": {"relatedTools":["find-replace","trim-whitespace"],"relatedArticles":["how-to-clean-csv-data"]},
  "fix-encoding": {"relatedArticles":["fix-csv-encoding-issues"],"relatedTools":["repair-csv","trim-whitespace","excel-to-csv"]},
  "minify-json": {"relatedArticles":["csv-to-json"],"relatedTools":["csv-to-json","json-to-csv","repair-csv"]},
  "anonymize-data": {"relatedArticles":["anonymize-csv-data"],"relatedTools":["hash-data","column-manager","remove-duplicates"]},
  "hash-data": {"relatedArticles":["anonymize-csv-data"],"relatedTools":["anonymize-data","column-manager","find-replace"]},
  "smart-split": {"relatedTools":["split-by-column","column-manager","find-replace"],"relatedArticles":["how-to-clean-csv-data"]},
  "csv-to-markdown": {"relatedArticles":["what-is-csv-file"],"relatedTools":["csv-to-html","csv-to-json","merge-csv"]},
  "csv-to-html": {"relatedArticles":["what-is-csv-file"],"relatedTools":["csv-to-markdown","csv-to-json","excel-to-csv"]},
  "csv-to-yaml": {"relatedArticles":["csv-to-json"],"relatedTools":["csv-to-json","json-to-csv","csv-to-sql"]},
  "tsv-to-csv": {"relatedArticles":["csv-delimiters-explained"],"relatedTools":["excel-to-csv","json-to-csv","repair-csv"]},
  "fuzzy-duplicates": {"relatedArticles":["find-fuzzy-duplicates"],"relatedTools":["remove-duplicates","compare-files","find-replace"]},
  "csv-to-xml": {"relatedArticles":["what-is-csv-file"],"relatedTools":["xml-to-csv","csv-to-json","csv-to-html"]},
  "xml-to-csv": {"relatedArticles":["csv-delimiters-explained"],"relatedTools":["csv-to-xml","json-to-csv","html-to-csv"]},
  "csv-to-pdf": {"relatedArticles":["how-to-open-csv-files"],"relatedTools":["csv-to-markdown","csv-to-html","csv-to-excel"]},
  "csv-to-tsv": {"relatedArticles":["csv-delimiters-explained"],"relatedTools":["tsv-to-csv","csv-to-excel","csv-to-json"]},
  "markdown-to-csv": {"relatedArticles":["what-is-csv-file"],"relatedTools":["csv-to-markdown","html-to-csv","json-to-csv"]},
  "html-to-csv": {"relatedArticles":["how-to-open-csv-files"],"relatedTools":["csv-to-html","xml-to-csv","json-to-csv"]},
  "yaml-to-csv": {"relatedArticles":["csv-to-json"],"relatedTools":["csv-to-yaml","json-to-csv","xml-to-csv"]},
  "csv-to-latex": {"relatedArticles":["what-is-csv-file"],"relatedTools":["csv-to-markdown","csv-to-html","csv-to-pdf"]},
  "csv-to-php": {"relatedArticles":["csv-to-json"],"relatedTools":["csv-to-ruby","csv-to-json","mock-data-generator"]},
  "csv-to-ruby": {"relatedArticles":["csv-to-json"],"relatedTools":["csv-to-php","csv-to-json","mock-data-generator"]},
  "sql-create-table": {"relatedArticles":["generate-sql-insert-from-csv"],"relatedTools":["csv-to-sql","sql-update","sql-delete"]},
  "sql-update": {"relatedArticles":["import-csv-database"],"relatedTools":["sql-create-table","sql-delete","csv-to-sql"]},
  "sql-delete": {"relatedArticles":["import-csv-database"],"relatedTools":["sql-update","sql-create-table","csv-to-sql"]},
  "sql-to-csv": {"relatedArticles":["import-csv-database"],"relatedTools":["csv-to-sql","sql-create-table","json-to-csv"]},
  "column-statistics": {"relatedArticles":["prepare-csv-for-pandas"],"relatedTools":["data-profiler","frequency-analysis","outlier-detection"]},
  "data-profiler": {"relatedArticles":["how-to-clean-csv-data"],"relatedTools":["column-statistics","missing-values","quality-score"]},
  "frequency-analysis": {"relatedArticles":["clean-email-lists"],"relatedTools":["column-statistics","data-profiler","remove-duplicates"]},
  "correlation-analysis": {"relatedArticles":["prepare-csv-for-pandas"],"relatedTools":["column-statistics","data-profiler","outlier-detection"]},
  "outlier-detection": {"relatedArticles":["prepare-csv-for-pandas"],"relatedTools":["column-statistics","quality-score","remove-duplicates"]},
  "quality-score": {"relatedTools":["data-profiler","missing-values","type-detector"],"relatedArticles":["how-to-clean-csv-data","diagnose-csv-file-errors"]},
  "type-detector": {"relatedArticles":["diagnose-csv-file-errors"],"relatedTools":["data-profiler","sql-create-table","column-statistics"]},
  "missing-values": {"relatedArticles":["how-to-clean-csv-data"],"relatedTools":["quality-score","data-profiler","remove-empty-rows"]},
  "remove-empty-columns": {"relatedTools":["remove-empty-rows","column-manager","trim-whitespace"]},
  "add-row-numbers": {"relatedArticles":["how-to-clean-csv-data"],"relatedTools":["column-manager","sort-csv","merge-csv"]},
  "reverse-rows": {"relatedTools":["sort-csv","head-tail","sample-rows"]},
  "sort-csv": {"relatedTools":["filter-rows","reverse-rows","remove-duplicates"],"relatedArticles":["how-to-clean-csv-data","remove-duplicates-csv"]},
  "filter-rows": {"relatedTools":["sort-csv","remove-duplicates","find-replace"]},
  "sample-rows": {"relatedArticles":["csv-file-size-limits"],"relatedTools":["head-tail","filter-rows","split-large-file"]},
  "head-tail": {"relatedTools":["sample-rows","sort-csv","split-large-file"],"relatedArticles":["csv-file-size-limits","how-to-open-csv-files"]},
  "pivot-table": {"relatedArticles":["transpose-csv-data"],"relatedTools":["column-statistics","frequency-analysis","unpivot"]},
  "unpivot": {"relatedArticles":["transpose-csv-data"],"relatedTools":["pivot-table","transpose-csv","column-manager"]},
  "column-calculator": {"relatedArticles":["excel-changes-numbers"],"relatedTools":["column-statistics","column-manager","find-replace"]},
  "mock-data-generator": {"relatedTools":["validate-csv","data-profiler","csv-diagnostic"],"relatedArticles":["what-is-csv-file","import-csv-database"]},
  "prettify-json": {"relatedTools":["minify-json","validate-json","json-to-csv"],"relatedArticles":["convert-json-to-csv","csv-to-json"]},
  "regex-replace": {"relatedArticles":["find-and-replace-in-csv"],"relatedTools":["find-replace","extract-emails","extract-urls"]},
  "extract-emails": {"relatedTools":["extract-phones","extract-urls","remove-duplicates"],"relatedArticles":["clean-email-lists","anonymize-csv-data"]},
  "extract-phones": {"relatedArticles":["clean-email-lists"],"relatedTools":["extract-emails","extract-urls","regex-replace"]},
  "extract-urls": {"relatedTools":["extract-emails","frequency-analysis","find-replace"],"relatedArticles":["compare-two-csv-files","how-to-clean-csv-data"]},
  "validate-json": {"relatedTools":["prettify-json","minify-json","json-to-csv"],"relatedArticles":["csv-to-json","diagnose-csv-file-errors"]},
  "validate-csv": {"relatedTools":["repair-csv","validate-json","quality-score"]},
  "encrypt-csv": {"relatedTools":["decrypt-csv","hash-data","anonymize-data"],"relatedArticles":["anonymize-csv-data"]},
  "decrypt-csv": {"relatedTools":["encrypt-csv","validate-csv","csv-viewer"],"relatedArticles":["anonymize-csv-data"]},
  "redact-patterns": {"relatedArticles":["anonymize-csv-data"],"relatedTools":["anonymize-data","gdpr-remove","hash-data"]},
  "gdpr-remove": {"relatedArticles":["anonymize-csv-data"],"relatedTools":["anonymize-data","redact-patterns","column-manager"]},
  "unix-timestamp": {"relatedTools":["standardize-dates","number-formatter","column-calculator"],"relatedArticles":["import-transactions-quickbooks","prepare-csv-for-pandas"]},
  "number-formatter": {"relatedArticles":["excel-changes-numbers"],"relatedTools":["currency-converter","column-calculator","case-converter"]},
  "currency-converter": {"relatedArticles":["import-transactions-quickbooks"],"relatedTools":["unit-converter","number-formatter","column-calculator"]},
  "unit-converter": {"relatedTools":["currency-converter","number-formatter","column-calculator"]},
  "slugify": {"relatedTools":["find-replace","case-converter","trim-whitespace"],"relatedArticles":["how-to-clean-csv-data","what-is-csv-file"]},
  "pdf-to-csv": {"relatedArticles":["how-to-open-csv-files"],"relatedTools":["image-to-excel","repair-csv","validate-csv"]},
  "image-to-excel": {"relatedArticles":["convert-excel-to-csv"],"relatedTools":["pdf-to-csv","csv-to-excel","validate-csv"]},
  "csv-viewer": {"relatedTools":["csv-editor","csv-diagnostic","csv-to-excel"],"relatedArticles":["how-to-open-csv-files","csv-file-size-limits"]},
  "csv-editor": {"relatedTools":["csv-viewer","find-replace","column-manager"],"relatedArticles":["how-to-clean-csv-data","how-to-open-csv-files"]},
  "join-csv": {"relatedTools":["merge-csv","compare-files","csv-diagnostic"],"relatedArticles":["merge-csv-different-headers","merge-multiple-csv-files","how-to-join-csv-files-by-column"]},
  "csv-diagnostic": {"relatedTools":["repair-csv","fix-encoding","validate-csv"],"relatedArticles":["fix-csv-parsing-errors","fix-csv-encoding-issues","csv-delimiters-explained","diagnose-csv-file-errors"]},
  "csv-to-vcf": {"relatedTools":["vcf-to-csv","remove-duplicates","anonymize-data"],"relatedArticles":["convert-csv-to-vcf"]},
  "vcf-to-csv": {"relatedTools":["csv-to-vcf","csv-editor","remove-duplicates"],"relatedArticles":["convert-csv-to-vcf"]},
  "csv-to-ndjson": {"relatedTools":["ndjson-to-csv","csv-to-json","json-to-csv"],"relatedArticles":["csv-to-json","convert-csv-to-ndjson"]},
  "ndjson-to-csv": {"relatedTools":["csv-to-ndjson","json-to-csv","csv-diagnostic"],"relatedArticles":["convert-json-to-csv"]},
  "csv-to-geojson": {"relatedTools":["geojson-to-csv","csv-diagnostic"],"relatedArticles":["convert-csv-to-geojson"]},
  "geojson-to-csv": {"relatedTools":["csv-to-geojson","csv-viewer"],"relatedArticles":["convert-csv-to-geojson"]},
  "csv-to-ics": {"relatedTools":["ics-to-csv","csv-diagnostic"],"relatedArticles":["convert-csv-to-ics-calendar"]},
  "ics-to-csv": {"relatedTools":["csv-to-ics","csv-viewer"],"relatedArticles":["convert-csv-to-ics-calendar"]},
  "csv-to-sqlite": {"relatedTools":["csv-to-sql","sql-create-table","csv-diagnostic"],"relatedArticles":["convert-csv-to-sqlite"]},
  "csv-to-parquet": {"relatedTools":["parquet-to-csv","csv-to-sqlite","csv-to-ndjson"],"relatedArticles":["convert-csv-to-parquet"]},
  "parquet-to-csv": {"relatedTools":["csv-to-parquet","csv-viewer","csv-diagnostic"],"relatedArticles":["convert-csv-to-parquet","prepare-csv-for-pandas"]},
  "csv-schema": {"relatedTools":["csv-to-json","validate-json","csv-diagnostic"],"relatedArticles":["diagnose-csv-file-errors"]},
  "csv-formula-scanner": {"relatedTools":["csv-to-excel","csv-diagnostic","csv-viewer"],"relatedArticles":["diagnose-csv-file-errors"]},
  "change-csv-delimiter": {"relatedTools":["csv-diagnostic","repair-csv","csv-viewer"],"relatedArticles":["csv-delimiters-explained"]},
  "csv-stats": {"relatedArticles":["how-to-clean-csv-data"],"relatedTools":["csv-diagnostic","csv-viewer","data-profiler"]},
  "csv-unique-values": {"relatedArticles":["remove-duplicates-csv"],"relatedTools":["csv-stats","csv-editor","csv-diagnostic"]},
  "csv-fix-headers": {"relatedArticles":["fix-csv-parsing-errors"],"relatedTools":["csv-duplicate-columns","csv-diagnostic","csv-viewer"]},
  "csv-duplicate-columns": {"relatedArticles":["remove-duplicates-csv"],"relatedTools":["csv-fix-headers","csv-diagnostic","csv-stats"]},
};

/** Behavioral claims are derived from the same records shown beside the uploader. */
export function getToolSEO(slug: string): ToolSEO | null {
  const tool = getTool(slug);
  if (!tool) return null;
  const relatedTools = RELATED[slug]?.relatedTools || TOOLS.filter(item => item.category === tool.category && item.slug !== slug).slice(0, 3).map(item => item.slug);
  const relatedArticles = RELATED[slug]?.relatedArticles;
  const profile = TOOL_SEO_PROFILES[slug];
  if (profile) {
    return {
      ...profile,
      hasUniqueFaqs: profile.faqs.length > 0,
      relatedTools,
      relatedArticles,
    };
  }
  const capability = capabilities[tool.action];
  const guidance = getToolGuidance(slug, tool.description);
  const batchDetail = tool.supportsBatch
    ? 'Supports batch processing for up to 50 files (500 MB combined) downloaded as a ZIP archive.'
    : tool.maxFiles > 1
      ? `Accepts up to ${tool.maxFiles} files per browser run.`
      : `Processes single files locally (${PROCESSING_LIMITS.split('.')[0]}).`;
  const points = Array.from(new Set([
    tool.description,
    capability?.details || guidance.output,
    batchDetail,
    'Runs locally in your browser with zero server uploads or account sign-up.',
  ])).filter(point => point && point !== 'A new file or report produced locally in your browser.');

  return {
    seoTitle: tool.seoTitle,
    h1Title: tool.title,
    metaDescription: `${tool.description} Runs locally in your browser with HappyCSV.`,
    bestFor: guidance.bestFor,
    howToHeading: `How to use ${tool.title}`,
    howToSteps: guidance.workflow,
    whyPoints: points,
    faqs: [],
    hasUniqueFaqs: false,
    relatedTools,
    relatedArticles,
  };
}
