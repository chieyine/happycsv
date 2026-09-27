# CSV and JSON troubleshooting fixtures

These deliberately malformed or awkward files reproduce common import problems documented in the HappyCSV troubleshooting library. Never overwrite a production file while testing a repair.

| File | Reproduces | Suggested tool |
| --- | --- | --- |
| `semicolon-delimiter.csv` | A semicolon-delimited file opening in one column | Change CSV Delimiter |
| `unexpected-quote.csv` | An unescaped quote inside a quoted value | CSV Diagnostic; manually correct the quote |
| `inconsistent-columns.csv` | Rows with different field counts | CSV Diagnostic |
| `leading-zeros.csv` | Identifiers spreadsheets may coerce to numbers | CSV Viewer |
| `duplicate-headers.csv` | Repeated column names | Find Duplicate Columns |
| `blank-records.csv` | Empty records between valid rows | Remove Empty Rows |
| `formula-cells.csv` | Values that spreadsheet software may execute as formulas | Formula Injection Scanner |
| `ndjson-records.ndjson` | One JSON object per line rather than one JSON document | NDJSON to CSV |
| `invalid-trailing-comma.json` | Strict JSON syntax failure | Validate JSON |

The formula fixture uses an invalid example domain. Treat all formula-like cells as untrusted until reviewed in context.
