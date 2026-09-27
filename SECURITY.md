# Security notes

Updated September 27, 2026 following a source-code audit. This document describes the implementation; it is not a security certification.

## Data handling

Selected files are read in the browser. Most processing actions run in a Web Worker and return a Blob for download. PDF.js uses a document-side controller and a dedicated PDF worker. No file-processing API or server upload path is present in the application source.

Files and processing results are kept in memory. The former automatic IndexedDB workspace cache has been removed; opening a tool requests deletion of that legacy database. Deletion is best effort and may wait for older tabs to release it. Closing those tabs and clearing site storage removes any legacy local copy.

Optional templates store explicitly saved settings in local storage. Passwords and workbook sheet lists are excluded, and existing templates are cleaned when loaded. Saved settings can still contain text deliberately entered into a tool, such as find/replace values or column names. Recent activity stores filenames, sizes, tool identifiers, and timestamps. These are local metadata, not anonymous data. Theme preference also uses local storage.

Vercel Analytics receives site usage and fixed tool-event metadata. Its `beforeSend` hook removes query strings and fragments from event URLs. The application does not intentionally include file contents, cell values, passwords, or filenames in those events. Static asset requests and analytics still involve network traffic.

## Implemented safeguards

- Input, output, row, column, cell, workbook-expansion, and time limits are enforced by shared processing helpers. Complex documents have a 20 MB cap; regex operations have a 2 MB cap; fuzzy matching allows 2,000 rows of short values.
- A two-minute execution deadline terminates the worker or aborts PDF processing. Cancellation preserves the input and settings.
- XML and HTML use worker-compatible parsers. YAML aliases/custom tags, XML entity declarations/mixed content, ambiguous SQL statements, and unsupported HTML table shapes are rejected.
- Shared CSV export handling for formula-like text and headers; ordinary numeric strings are retained. This does not prevent spreadsheet applications from reinterpreting numeric identifiers or dates when opening a CSV.
- Parser errors rejected on shared CSV paths; malformed quoting is not silently repaired by guessing record boundaries.
- JSON-LD serialization escapes characters that could terminate its script element.
- SQL exporters quote identifiers and escape values; generated statements should still be reviewed before running them against a database.
- Encryption uses Web Crypto with PBKDF2 and AES-GCM. Passwords are entered for the current session rather than restored from links or saved templates.
- Content Security Policy and other response headers are configured in `vercel.json` and generated `public/_headers` / `public/.htaccess`. Actual enforcement depends on deployment configuration.

Web Workers keep expensive operations off the interface thread. They are not a separate-origin security boundary. The application adds an execution deadline and size/work budgets, but these do not guarantee a hard memory ceiling inside third-party decoders or on every device. The interface supports terminating a processing worker with Cancel.

## Dependencies and vendored assets

Use `npm ci` for a reproducible installation. The dependency update completed with zero known vulnerabilities reported by npm on September 27, 2026. That result reflects the advisory database at the time; it is not a guarantee against unknown vulnerabilities.

OCR JavaScript, WebAssembly, and English language data are copied from installed packages using `npm run assets:sync`. Their versions, source paths, byte lengths, licenses, repositories, and SHA-256 hashes are recorded in `public/tesseract/manifest.json`. `npm run assets:check` checks both source equality and manifest freshness. See [ASSETS.md](ASSETS.md).

## Declared limits

Capability descriptions are shared between the interface and tool guidance. PDF import extracts selectable text per page, OCR exports English text in an Excel cell, and PDF export is a wrapped ASCII text report. Specialist imports preserve source details or reject unsupported input rather than claiming full format fidelity.

See [AUDIT_REPORT.md](AUDIT_REPORT.md) for the implementation record and remaining validation limits. No tests, browser interaction checks, deployment checks, or performance benchmarks were performed. Successful linting and compilation do not establish correctness of every output format or accessibility compliance.

## Reporting

Use the [HappyCSV contact page](https://happycsv.com/contact/) to contact the author privately and arrange a reporting channel. Include the affected tool, browser, a minimal synthetic example, and the impact. Do not send real sensitive records or publish working exploit details in a public issue.
