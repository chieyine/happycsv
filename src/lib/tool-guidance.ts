import { getTool } from './registry';
import { capabilities } from './tools/spec';
export type ToolGuidance = {
  bestFor: string;
  workflow: string[];
  output: string;
};

const GUIDANCE: Record<string, ToolGuidance> = {
  "merge-csv": {
    bestFor: "Combining monthly exports, vendor files, or multiple CSVs into one clean dataset.",
    workflow: ["Add the files in the order you want them combined.", "Review the file queue and adjust the file order.", "Process locally, then download the combined CSV."],
    output: "A single CSV with your source rows combined in order.",
  },
  "excel-to-csv": {
    bestFor: "Turning Excel workbooks into portable CSV files for analysis, imports, or automation.",
    workflow: ["Upload an .xlsx or .xls workbook.", "Choose a sheet or export mode when prompted.", "Download the CSV and continue in your destination tool."],
    output: "A UTF-8 CSV that is ready for spreadsheets, databases, and scripts.",
  },
  "remove-duplicates": {
    bestFor: "Cleaning repeated records before analysis, reporting, or a database import.",
    workflow: ["Upload your CSV.", "Rows are compared across every column.", "Process locally and inspect the output preview before downloading."],
    output: "A cleaned file with duplicate rows removed while preserving your data locally.",
  },
  "csv-to-json": {
    bestFor: "Converting tabular data into JSON for APIs, apps, and developer workflows.",
    workflow: ["Upload a CSV or try the sample file.", "The output contains one JSON object per data row, with string values.", "Download the generated JSON and validate it in your target system."],
    output: "Structured JSON generated entirely in your browser.",
  },
  "csv-viewer": {
    bestFor: "Quickly opening and searching a CSV without installing spreadsheet software.",
    workflow: ["Choose a CSV file from your device.", "Search rows or inspect columns in the local table.", "Download a copy when you are finished reviewing."],
    output: "A readable local table preview and an optional CSV copy.",
  },
  "csv-editor": {
    bestFor: "Making a small number of reviewed cell corrections without changing the original file.",
    workflow: ["Upload a browser-sized CSV.", "Edit cells in the first 50 rows and apply your changes.", "Process and download the edited file; the remaining rows are preserved."],
    output: "A new CSV containing the reviewed cell edits.",
  },
  "join-csv": {
    bestFor: "Combining columns from two files using a shared ID, email, SKU, or key.",
    workflow: ["Upload the two source CSVs.", "Choose the key column in each file.", "Select the join type, inspect the result, and download it."],
    output: "A joined CSV with matched and, when selected, unmatched rows.",
  },
  "csv-diagnostic": {
    bestFor: "Understanding why a CSV import fails before applying a repair.",
    workflow: ["Upload the problematic file.", "Review delimiter, encoding, headers, row-shape, and type findings.", "Use the recommended repair tool and re-check the result."],
    output: "A JSON diagnostic report with actionable data-quality findings.",
  },
  "csv-to-vcf": {
    bestFor: "Moving spreadsheet contacts into iPhone, iCloud, Google Contacts, or Outlook.",
    workflow: ["Upload a contact CSV.", "Confirm or manually map name, email, phone, company, and address fields.", "Preview the first contacts, choose vCard 3.0 or 4.0, then download the VCF."],
    output: "A mapped vCard file with one contact per CSV row.",
  },
  "vcf-to-csv": {
    bestFor: "Turning contact exports into a spreadsheet for cleanup or migration.",
    workflow: ["Upload a .vcf file.", "Review extracted contact fields.", "Download the CSV and optionally deduplicate it."],
    output: "A spreadsheet-ready CSV of the contact cards.",
  },
  "csv-to-parquet": {
    bestFor: "Preparing CSV data for DuckDB, Python, analytics, and columnar data pipelines.",
    workflow: ["Upload a CSV.", "Review the inferred table columns.", "Download the Parquet file and use it in your analytics stack."],
    output: "An Apache Parquet file generated in a browser worker.",
  },
  "parquet-to-csv": {
    bestFor: "Inspecting or sharing a Parquet dataset in spreadsheet-friendly form.",
    workflow: ["Upload a Parquet file.", "Review the decoded table.", "Download a CSV for inspection or handoff."],
    output: "A CSV containing the decoded Parquet rows.",
  },
  "csv-to-ndjson": {
    bestFor: "Creating JSON Lines for APIs, logs, BigQuery, and streaming-style pipelines.",
    workflow: ["Upload a CSV.", "Review one JSON object per row.", "Download the NDJSON file."],
    output: "A newline-delimited JSON file.",
  },
  "ndjson-to-csv": {
    bestFor: "Turning JSONL logs or API records into a flat spreadsheet.",
    workflow: ["Upload an NDJSON or JSONL file.", "Review flattened nested fields.", "Download the CSV or fix the reported line if parsing fails."],
    output: "A CSV with one row per JSON record.",
  },
  "csv-to-geojson": {
    bestFor: "Mapping latitude/longitude rows in GIS and web-map workflows.",
    workflow: ["Upload a CSV with coordinate columns.", "Choose or confirm latitude and longitude.", "Download the GeoJSON FeatureCollection."],
    output: "GeoJSON point features with the other columns as properties.",
  },
  "geojson-to-csv": {
    bestFor: "Inspecting GeoJSON properties and point coordinates in a spreadsheet.",
    workflow: ["Upload a GeoJSON FeatureCollection.", "Review properties and extracted coordinates.", "Download the flattened CSV."],
    output: "A CSV of feature properties and point coordinates.",
  },
  "csv-to-ics": {
    bestFor: "Importing a spreadsheet of events into a calendar application.",
    workflow: ["Upload an event CSV.", "Choose title and start/date fields.", "Download the ICS file and import it manually."],
    output: "An ICS calendar file containing the event rows.",
  },
  "ics-to-csv": {
    bestFor: "Reporting on calendar events in a spreadsheet.",
    workflow: ["Upload an ICS file.", "Review extracted event fields.", "Download the CSV for analysis or cleanup."],
    output: "A CSV containing calendar event records.",
  },
  "csv-to-sqlite": {
    bestFor: "Creating a reviewable SQLite import script from a CSV dataset.",
    workflow: ["Upload the CSV.", "Choose a safe table name.", "Review the generated schema and INSERT statements before running them."],
    output: "A SQLite-compatible SQL script.",
  },
  "csv-schema": {
    bestFor: "Creating a JSON Schema starting point from a representative CSV export.",
    workflow: ["Upload a representative CSV.", "Review string fields and suggested types before adopting a schema.", "Download and refine the schema for your API or validator."],
    output: "A JSON Schema document describing the CSV rows.",
  },
  "csv-formula-scanner": {
    bestFor: "Finding formula-like cells before opening or sharing a CSV in spreadsheet software.",
    workflow: ["Upload the CSV.", "Review the row, column, and suspicious value report.", "Remove or verify findings before distributing the source file."],
    output: "A CSV report of formula-like values.",
  },
  "change-csv-delimiter": {
    bestFor: "Converting comma, tab, semicolon, or pipe-delimited files for a different import system.",
    workflow: ["Choose the input delimiter or auto-detect it.", "Choose the output delimiter.", "Download and verify the converted file."],
    output: "A CSV serialized with the selected delimiter.",
  },
  "csv-stats": {
    bestFor: "Checking row count, column count, headers, and file size before an import or handoff.",
    workflow: ["Upload the CSV.", "Review the compact file report.", "Download the JSON summary if you need to share it."],
    output: "A JSON report with basic CSV dimensions and headers.",
  },
  "csv-unique-values": {
    bestFor: "Building a clean list of distinct IDs, categories, regions, or filter values.",
    workflow: ["Upload the CSV.", "Choose the source column.", "Download the sorted unique-value CSV."],
    output: "A one-column CSV containing non-empty unique values.",
  },
  "csv-fix-headers": {
    bestFor: "Making headers safe and predictable for APIs, databases, and imports.",
    workflow: ["Upload the CSV.", "Let HappyCSV normalize and deduplicate header names.", "Download the repaired CSV."],
    output: "A CSV with normalized, unique machine-friendly headers.",
  },
  "csv-duplicate-columns": {
    bestFor: "Checking whether repeated or empty headers will confuse an import or analysis tool.",
    workflow: ["Upload the CSV.", "Review repeated and empty header findings.", "Fix the source or use the header repair tool."],
    output: "A JSON report of duplicate and empty headers.",
  },
};

export function getToolGuidance(slug: string, description?: string) {
  const tool = getTool(slug);
  const capability = tool && capabilities[tool.action];
  if (capability) return { bestFor: capability.description, workflow: ['Choose a supported file within the displayed limits.', 'Review the supported format and configure the available options.', 'Process locally, review the result, and download it.'], output: capability.details };
  return GUIDANCE[slug] ?? {
    bestFor: description || "A focused transformation where you want to review the result before downloading it.",
    workflow: ["Choose a supported file or use sample data when available.", "Set the options shown for this workflow.", "Process the file locally, inspect the result, and download a new copy."],
    output: "A new file or report produced locally in your browser.",
  };
}
