export type ToolAction = 
  // Existing actions
  | "MERGE" | "SPLIT_ROWS" | "SPLIT_COLUMN" | "DEDUPE" | "COMPARE" 
  | "EXCEL_TO_CSV" | "CSV_TO_EXCEL" | "JSON_TO_CSV" | "CSV_TO_JSON" | "CSV_TO_SQL" 
  | "FIND_REPLACE" | "CASE_CONVERT" | "TRIM_WHITESPACE" | "STANDARDIZE_DATES" | "COLUMN_MANAGER"
  | "REPAIR_CSV" | "FIX_ENCODING" | "MINIFY_JSON"
  | "ANONYMIZE" | "HASH_DATA"
  | "SMART_SPLIT" | "PDF_TO_CSV" | "IMAGE_TO_EXCEL"
  | "TRANSPOSE" | "REMOVE_EMPTY_ROWS"
  | "CSV_TO_MARKDOWN" | "CSV_TO_HTML" | "CSV_TO_YAML" | "TSV_TO_CSV" | "FUZZY_DEDUPE"
  // New conversion actions
  | "CSV_TO_XML" | "XML_TO_CSV" | "CSV_TO_PDF" | "CSV_TO_TSV"
  | "MARKDOWN_TO_CSV" | "HTML_TO_CSV" | "YAML_TO_CSV"
  | "CSV_TO_LATEX" | "CSV_TO_PHP" | "CSV_TO_RUBY"
  // New SQL/Database actions
  | "SQL_CREATE_TABLE" | "SQL_UPDATE" | "SQL_DELETE" | "SQL_TO_CSV"
  // New Data Analysis actions
  | "COLUMN_STATS" | "DATA_PROFILE" | "FREQUENCY" | "CORRELATION"
  | "OUTLIERS" | "QUALITY_SCORE" | "TYPE_DETECT" | "MISSING_VALUES"
  // New Advanced Operations actions
  | "REMOVE_EMPTY_COLS" | "ADD_ROW_NUMBERS" | "REVERSE_ROWS" | "SORT"
  | "FILTER" | "SAMPLE" | "HEAD_TAIL" | "PIVOT" | "UNPIVOT" | "CALCULATE"
  // New Developer Tools actions
  | "MOCK_DATA" | "PRETTIFY_JSON" | "REGEX_REPLACE" | "EXTRACT_EMAILS"
  | "EXTRACT_PHONES" | "EXTRACT_URLS" | "VALIDATE_JSON" | "VALIDATE_CSV"
  // New Security actions
  | "ENCRYPT" | "DECRYPT" | "REDACT" | "GDPR_REMOVE"
  // New Productivity actions
  | "UNIX_TIMESTAMP" | "NUMBER_FORMAT" | "CURRENCY_CONVERT" | "UNIT_CONVERT" | "SLUGIFY"
  // Workspace, diagnostics, joins, and adjacent format workflows
  | "CSV_VIEW" | "CSV_EDIT" | "JOIN" | "CSV_DIAGNOSTIC"
  | "CSV_TO_VCF" | "VCF_TO_CSV" | "CSV_TO_NDJSON" | "NDJSON_TO_CSV"
  | "CSV_TO_GEOJSON" | "GEOJSON_TO_CSV" | "CSV_TO_ICS" | "ICS_TO_CSV"
  | "CSV_TO_SQLITE" | "CSV_TO_PARQUET" | "PARQUET_TO_CSV"
  | "CSV_TO_SCHEMA" | "FORMULA_SCAN" | "CSV_REDELIMITER"
  | "CSV_STATS" | "CSV_UNIQUE_VALUES" | "CSV_FIX_HEADERS" | "CSV_DUPLICATE_COLUMNS";

/** Serializable, explicitly named settings shared by the UI and processing layer. */
export interface ToolOptions {
  aggregation?: string; algo?: string; arrayHandling?: string; autoFitColumns?: boolean; caseType?: string;
  column?: string; columnField?: string; columnName?: string; columnToSplit?: string;
  columns?: string[]; columnsToKeep?: string[]; columnOrder?: string[]; newColumnOrder?: string[];
  columnRenames?: Record<string, string>; contactMapping?: Record<string, string>;
  count?: number; decimals?: number; descriptionColumn?: string; dialect?: string;
  direction?: string; endColumn?: string; factor?: number; findText?: string;
  flags?: string; formula?: string; fromCurrency?: string; fromUnit?: string;
  idColumns?: string[]; includeBom?: boolean; inputDelimiter?: string; joinType?: string; keyColumn?: string;
  latitudeColumn?: string; leftColumn?: string; locale?: string; locationColumn?: string;
  longitudeColumn?: string; method?: string; mode?: string; newColumnName?: string;
  operator?: string; order?: string; outputDelimiter?: string; password?: string;
  pattern?: string; phoneType?: string; rate?: number; replaceText?: string; replacement?: string;
  rightColumn?: string; rowField?: string; rows?: number; rowsPerFile?: number; sampleSize?: number;
  selectedSheet?: string; sheetName?: string; sheetNames?: string[]; sourceEncoding?: string; startColumn?: string;
  summaryColumn?: string; tableName?: string; threshold?: number; toCurrency?: string;
  toUnit?: string; value?: string; valueField?: string; vcardVersion?: string;
}
export type ProcessingAction = ToolAction | 'INSPECT_FILE' | 'ANALYZE_FILE';
export interface WorkerMessage { action: ProcessingAction; files: File[]; options?: ToolOptions; batchMode?: boolean }
export type Row = Record<string, unknown>;
export interface TableData { data: Row[]; headers: string[] }
export interface FileResult { blob: Blob; fileName: string; message?: string }
export interface ColumnSummary {
  name: string; type: 'number' | 'boolean' | 'text'; totalCount: number; uniqueCount: number; emptyCount: number;
  emptyPercent: number; topValues: { value: string; count: number }[]; min?: number; max?: number; avg?: number;
}
export interface DataSummary { rowCount: number; columnCount: number; fileSize: number; columns: ColumnSummary[] }
export type WorkerEvent =
  | ({ status: 'DONE' } & FileResult)
  | { status: 'PROGRESS'; progress: number; message?: string }
  | { status: 'ERROR'; message: string }
  | { status: 'INSPECTED'; headers: string[]; sheetNames?: string[]; preview?: string[][] }
  | { status: 'DONE_ANALYSIS'; summary: DataSummary };
