export type ToolGuidance = {
  bestFor: string;
  workflow: string[];
  output: string;
};

const GUIDANCE: Record<string, ToolGuidance> = {
  "merge-csv": {
    bestFor: "Combining monthly exports, vendor files, or multiple CSVs into one clean dataset.",
    workflow: ["Add the files in the order you want them combined.", "Review the file queue and choose any merge options.", "Process locally, then download the combined CSV."],
    output: "A single CSV with your source rows combined in order.",
  },
  "excel-to-csv": {
    bestFor: "Turning Excel workbooks into portable CSV files for analysis, imports, or automation.",
    workflow: ["Upload an .xlsx or .xls workbook.", "Choose a sheet or export mode when prompted.", "Download the CSV and continue in your destination tool."],
    output: "A UTF-8 CSV that is ready for spreadsheets, databases, and scripts.",
  },
  "remove-duplicates": {
    bestFor: "Cleaning repeated records before analysis, reporting, or a database import.",
    workflow: ["Upload your CSV or spreadsheet.", "Select the columns that define a duplicate.", "Process locally and inspect the output preview before downloading."],
    output: "A cleaned file with duplicate rows removed while preserving your data locally.",
  },
  "csv-to-json": {
    bestFor: "Converting tabular data into JSON for APIs, apps, and developer workflows.",
    workflow: ["Upload a CSV or try the sample file.", "Choose the JSON structure if options are available.", "Download the generated JSON and validate it in your target system."],
    output: "Structured JSON generated entirely in your browser.",
  },
};

export function getToolGuidance(slug: string) {
  return GUIDANCE[slug] ?? null;
}
