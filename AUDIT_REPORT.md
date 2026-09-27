# HappyCSV code audit and implementation

September 27, 2026 · File-by-file source review followed by implementation · No agents used

## Outcome

All ten source-level recommendations have been implemented. HappyCSV remains a static, local-processing application with the same 101 tools, 42 aliases, 67 troubleshooting pages, and 54 articles. The common flow remains choose files → configure → process → review/download. No backend, accounts, generic plugin framework, or new user-facing workflow was added.

The original audit accounts for all **192 files tracked at its start**. Application source was reviewed for control flow, data preservation, privacy, state management, usability, and maintenance. Article review covered structure, metadata, links, mappings, and selected implementation claims; it was not a complete external fact-check. Minified/vendor assets received inventory/provenance review, not decompilation or a full dependency source audit. New implementation files are accounted for below.

No automated tests were added or run. No browser interaction, performance benchmarks, deployment, commit, or search-engine submission was performed. The requested code work and static verification are complete; runtime and accessibility certification are outside this validation scope.

## Implemented recommendations

| Finding | Change | Deliberate supported scope |
| --- | --- | --- |
| F1: XML/HTML worker failures | Replaced DOMParser with worker-compatible XML and HTML parsers; worker source has a separate environment type check. | XML data records with attributes; one rectangular HTML table. Mixed XML content/entities and merged/nested HTML tables are rejected. |
| F2: PDF integration | Added a document-side PDF.js controller and explicitly bundled worker, with cleanup, cancellation, progress, and a deadline. | Selectable text, one CSV row per page, up to 500 pages. No reconstruction of tables or scanned-page OCR. |
| F3: Silent loss and collisions | Real YAML parsing; a bounded SQL tokenizer; repeated contact fields, event/timezone/recurrence source details, and GeoJSON geometries retained; shared collision-safe column generation; complete wrapped PDF reports. | YAML scalar text is preserved; aliases/custom tags are rejected. SQL imports one table of explicit INSERT values. Calendar imports do not expand recurrence. PDF reports explicitly reject non-ASCII text. |
| F4: Overstated capabilities | One shared capability/default/batch record feeds upload guidance, registry descriptions, SEO, aliases, troubleshooting, and article notices. Removed duplicated SEO behavior copy and corrected affected prose. | OCR exports recognized English text in an Excel cell; SQLite export produces a SQL script; completeness measures populated cells only. |
| F5: Numeric ambiguity and expansion | Shared strict decimal/ISO policy preserves identifier-like strings. Added row, column, cell, output, expanded-workbook, fuzzy, regex, correlation, and elapsed-time budgets. | Ambiguous dates remain unchanged or are rejected by date-required exports. Missing/non-numeric values do not become zero in numeric operations. Budgets do not promise a hard browser memory ceiling. |
| F6: Large, broadly typed modules | Split the worker into action families and parsing helpers; extracted four settings modules plus previews. Added explicit options/messages and centralized defaults, batch support, and extensions. | The main worker is a small dispatcher; the UI retains a straightforward lifecycle without a plugin framework. |
| F7: Labels, themes, and previews | Added a shared labeled-field component, workflow focus, semantic statuses/errors, shared color tokens, and consistent find/replace previews. | Find/replace changes values while retaining headers. Actual keyboard, screen-reader, narrow-screen, and contrast verification has not been performed. |
| F8: Article headings/demo | Heading IDs come from one Markdown-AST heading list with global collision handling; navigation consumes that list. Demo rendering replaces the fenced block wrapper. | Linked/formatted and setext headings use the same text and IDs in the article and navigation. |
| F9: Misleading verification | Removed copied worker/reorder tests and four obsolete standalone scripts. Kept real-helper/content checks; adapted the existing SEO-content import to its new accessor. `verify` runs static checks separately. | No new tests and no test execution. Compilation does not establish conversion correctness. |
| F10: OCR/hosting provenance | Added reproducible asset copying and SHA-256 manifests; preserved the original English dataset and runtime variants. Generate Apache/static headers and redirects from Vercel config. Restricted automatic IndexNow runs to production. | Static file consistency is checked. OCR loading and actual host responses remain unverified in a browser/deployment. |

The earlier cleanup remains: recoverable errors and cancellation, applied edits becoming the processing input, removal of automatic file/password persistence and setup links, safer shared CSV export, corrected navigation, and removal of unused components.

## Verification record

| Check | Result |
| --- | --- |
| Lint | Passed on the final source |
| Application and worker TypeScript | Passed on the final source, including the worker-only environment |
| Production static export | Passed cleanly: all 481 entries generated; final build compiled in 28.9 seconds and generated pages in 79 seconds |
| Static content/SEO audit | Passed: 54 articles, 143 tool routes, 67 problem pages, 16 redirects, zero warnings |
| OCR asset integrity and manifest | Passed: all 10 runtime assets match their pinned source files |
| Generated host configuration | Passed: static/Apache files match vercel.json |
| Dependency advisories | npm reported 0 known vulnerabilities after compatible updates; Next.js 16.3.6 and Vitest 4.1.11 resolved; missing image-runtime dependency restored in the lockfile |
| Diff whitespace | Passed |
| Automated tests and browser/deployment checks | Not run |

The remaining limitations are explicit format boundaries and unperformed runtime validation, rather than an assertion that every file conversion is lossless. Keep original source files and review generated output before importing into another system.

## File-by-file inventory

Each original tracked file appears once. These notes record the initial inspection; the implementation table above supersedes the original follow-up wording. New implementation files are listed afterward. “Reviewed” means source inspection, not a guarantee of correctness. Removed paths are retained in this inventory to account for the starting repository. Content and vendor review depths are explicitly labeled.

| File | Review and disposition |
| --- | --- |
| [.github/workflows/indexnow.yml](.github/workflows/indexnow.yml) | Reviewed and restricted automatic IndexNow runs to successful production deployments. Manual dispatch remains available; not invoked. |
| [.gitignore](.gitignore) | Reviewed exclusions for dependencies, generated output, local configuration, and secrets; no change. |
| [README.md](README.md) | Updated architecture, commands, supported scope, processing limits, and validation record. |
| [SECURITY.md](SECURITY.md) | Updated data handling, bounded processing, format limits, current advisory result, and asset provenance without certification claims. |
| `__tests__/column_reorder.test.ts` (removed) | Retired copied algorithms or source-pattern checks that did not establish application behavior. No tests run or added. |
| [__tests__/contact_mapping.test.ts](__tests__/contact_mapping.test.ts) | Inspected existing assertions and imported helpers/content. Not run or changed; does not establish end-to-end processing correctness (F9). |
| [__tests__/content-integrity.test.ts](__tests__/content-integrity.test.ts) | Inspected existing assertions and imported helpers/content. Not run or changed; does not establish end-to-end processing correctness (F9). |
| [__tests__/export_safety.test.ts](__tests__/export_safety.test.ts) | Inspected existing assertions and imported helpers/content. Not run or changed; does not establish end-to-end processing correctness (F9). |
| [__tests__/json_flatten.test.ts](__tests__/json_flatten.test.ts) | Inspected existing assertions and imported helpers/content. Not run or changed; does not establish end-to-end processing correctness (F9). |
| [__tests__/utils.test.ts](__tests__/utils.test.ts) | Inspected existing assertions and imported helpers/content. Not run or changed; does not establish end-to-end processing correctness (F9). |
| `__tests__/worker.test.ts` (removed) | Retired copied algorithms or source-pattern checks that did not establish application behavior. No tests run or added. |
| [blog/anonymize-csv-data.md](blog/anonymize-csv-data.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Anonymize CSV Data Without Ruining the Dataset. External instructions and every prose claim were not independently verified (F4). |
| [blog/clean-email-lists.md](blog/clean-email-lists.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Clean Email Lists Before Sending (5-Step Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/compare-two-csv-files.md](blog/compare-two-csv-files.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Compare Two CSV Files (Find Differences). External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-csv-to-geojson.md](blog/convert-csv-to-geojson.md) | Content-source review: frontmatter, heading structure and 2 internal link(s); title: Convert CSV Coordinates to GeoJSON Without Swapping Latitude and Longitude. External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-csv-to-ics-calendar.md](blog/convert-csv-to-ics-calendar.md) | Content-source review: frontmatter, heading structure and 1 internal link(s); title: Convert a CSV Event List to ICS Without Shifting the Times. External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-csv-to-ndjson.md](blog/convert-csv-to-ndjson.md) | Content-source review: frontmatter, heading structure and 4 internal link(s); title: Convert CSV to NDJSON (JSON Lines) Without Losing Record Boundaries. External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-csv-to-parquet.md](blog/convert-csv-to-parquet.md) | Content-source review: frontmatter, heading structure and 3 internal link(s); title: Convert CSV to Parquet and Check the Schema Before You Trust It. External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-csv-to-sqlite.md](blog/convert-csv-to-sqlite.md) | Content-source review: frontmatter, heading structure and 1 internal link(s); title: Turn a CSV Into a Reviewable SQLite Import Script. External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-csv-to-vcf.md](blog/convert-csv-to-vcf.md) | Content-source review: frontmatter, heading structure and 2 internal link(s); title: Convert a Contact CSV to VCF Without Mangling Names or Phone Numbers. External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-excel-to-csv.md](blog/convert-excel-to-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Convert Excel to CSV (Without Losing Data). External instructions and every prose claim were not independently verified (F4). |
| [blog/convert-json-to-csv.md](blog/convert-json-to-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Convert JSON to CSV (Developer's Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/csv-delimiters-explained.md](blog/csv-delimiters-explained.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: CSV Delimiters Explained (Comma, Tab, Semicolon). External instructions and every prose claim were not independently verified (F4). |
| [blog/csv-file-size-limits.md](blog/csv-file-size-limits.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: CSV File Size Limits (Excel, Sheets, Databases). External instructions and every prose claim were not independently verified (F4). |
| [blog/csv-line-endings-crlf-lf.md](blog/csv-line-endings-crlf-lf.md) | Content-source review: frontmatter, heading structure and 11 internal link(s); title: CSV Line Endings: CRLF vs LF (and Why Imports Complain). External instructions and every prose claim were not independently verified (F4). |
| [blog/csv-to-json.md](blog/csv-to-json.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Convert CSV to JSON (Complete Guide with Examples). External instructions and every prose claim were not independently verified (F4). |
| [blog/csv-vs-xlsx-vs-txt.md](blog/csv-vs-xlsx-vs-txt.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: CSV vs XLSX vs TXT: Which Format to Use?. External instructions and every prose claim were not independently verified (F4). |
| [blog/csv-wont-open-excel.md](blog/csv-wont-open-excel.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Why Won't My CSV File Open in Excel? (7 Fixes). External instructions and every prose claim were not independently verified (F4). |
| [blog/csvjson-alternative.md](blog/csvjson-alternative.md) | Content-source review: frontmatter, heading structure and 14 internal link(s); title: Looking for a CSVJSON Alternative? A Privacy-First Option. External instructions and every prose claim were not independently verified (F4). |
| [blog/diagnose-csv-file-errors.md](blog/diagnose-csv-file-errors.md) | Content-source review: frontmatter, heading structure and 6 internal link(s); title: Diagnose a Broken CSV Before You Try to Repair It. External instructions and every prose claim were not independently verified (F4). |
| [blog/excel-changes-numbers.md](blog/excel-changes-numbers.md) | Content-source review: frontmatter, heading structure and 1 internal link(s); title: Stop Excel Changing Numbers in CSV Files. External instructions and every prose claim were not independently verified (F4). |
| [blog/excel-vs-csv.md](blog/excel-vs-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Excel vs CSV: Which Should You Actually Use?. External instructions and every prose claim were not independently verified (F4). |
| [blog/facebook-lead-reports.md](blog/facebook-lead-reports.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Combine Facebook Lead Reports (The Fast Way). External instructions and every prose claim were not independently verified (F4). |
| [blog/find-and-replace-in-csv.md](blog/find-and-replace-in-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Find and Replace in CSV Files (Bulk Edit Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/find-fuzzy-duplicates.md](blog/find-fuzzy-duplicates.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Find Fuzzy Duplicates in CSV Files. External instructions and every prose claim were not independently verified (F4). |
| [blog/fix-csv-encoding-issues.md](blog/fix-csv-encoding-issues.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Fix CSV Encoding Issues (UTF-8 Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/fix-csv-parsing-errors.md](blog/fix-csv-parsing-errors.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Fix 'EndOfStreamException' and CSV Errors. External instructions and every prose claim were not independently verified (F4). |
| [blog/fixed-width-vs-csv.md](blog/fixed-width-vs-csv.md) | Content-source review: frontmatter, heading structure and 6 internal link(s); title: Fixed-Width vs CSV: What Fixed-Column Files Are and How to Convert. External instructions and every prose claim were not independently verified (F4). |
| [blog/generate-sql-insert-from-csv.md](blog/generate-sql-insert-from-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Generate SQL INSERT Statements from CSV. External instructions and every prose claim were not independently verified (F4). |
| [blog/happycsv-vs-excel-power-query.md](blog/happycsv-vs-excel-power-query.md) | Content-source review: frontmatter, heading structure and 15 internal link(s); title: HappyCSV vs Excel Power Query: Which One for CSV Cleanup?. External instructions and every prose claim were not independently verified (F4). |
| [blog/how-to-clean-csv-data.md](blog/how-to-clean-csv-data.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Clean CSV Data Without Hiding the Original Problems. External instructions and every prose claim were not independently verified (F4). |
| [blog/how-to-create-csv-file.md](blog/how-to-create-csv-file.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Create a CSV File (3 Easy Methods). External instructions and every prose claim were not independently verified (F4). |
| [blog/how-to-join-csv-files-by-column.md](blog/how-to-join-csv-files-by-column.md) | Content-source review: frontmatter, heading structure and 1 internal link(s); title: Join Two CSV Files by ID, Email, or Another Shared Column. External instructions and every prose claim were not independently verified (F4). |
| [blog/how-to-open-csv-files.md](blog/how-to-open-csv-files.md) | Content-source review: frontmatter, heading structure and 4 internal link(s); title: How to Open a CSV File Without Damaging the Data. External instructions and every prose claim were not independently verified (F4). |
| [blog/import-csv-database.md](blog/import-csv-database.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Import CSV to MySQL/PostgreSQL (Step-by-Step Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/import-csv-to-hubspot.md](blog/import-csv-to-hubspot.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Import CSV to HubSpot (Contacts & Companies). External instructions and every prose claim were not independently verified (F4). |
| [blog/import-csv-to-salesforce.md](blog/import-csv-to-salesforce.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Import CSV to Salesforce (Step-by-Step Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/import-products-woocommerce.md](blog/import-products-woocommerce.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Import Products to WooCommerce via CSV. External instructions and every prose claim were not independently verified (F4). |
| [blog/import-transactions-quickbooks.md](blog/import-transactions-quickbooks.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Import Transactions to QuickBooks Online. External instructions and every prose claim were not independently verified (F4). |
| [blog/merge-csv-different-headers.md](blog/merge-csv-different-headers.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Merge CSV Files with Different Headers. External instructions and every prose claim were not independently verified (F4). |
| [blog/merge-csv-order-by-date.md](blog/merge-csv-order-by-date.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Merge CSV Files in Order by Date. External instructions and every prose claim were not independently verified (F4). |
| [blog/merge-mailchimp-exports.md](blog/merge-mailchimp-exports.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: Merge Mailchimp Exports (Email Marketing Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/merge-multiple-csv-files.md](blog/merge-multiple-csv-files.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Merge Multiple CSV Files (The Easy Way). External instructions and every prose claim were not independently verified (F4). |
| [blog/prepare-csv-for-pandas.md](blog/prepare-csv-for-pandas.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Prepare CSV Files for Python Pandas. External instructions and every prose claim were not independently verified (F4). |
| [blog/remove-duplicates-csv.md](blog/remove-duplicates-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Remove Duplicates from CSV Files (3 Methods). External instructions and every prose claim were not independently verified (F4). |
| [blog/repair-broken-csv-files.md](blog/repair-broken-csv-files.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Repair Broken CSV Files. External instructions and every prose claim were not independently verified (F4). |
| [blog/shopify-product-csv.md](blog/shopify-product-csv.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Prepare Shopify Product CSV (Complete Import Guide). External instructions and every prose claim were not independently verified (F4). |
| [blog/split-large-csv-files.md](blog/split-large-csv-files.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Split Large CSV Files (3 Easy Methods). External instructions and every prose claim were not independently verified (F4). |
| [blog/transpose-csv-data.md](blog/transpose-csv-data.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: How to Transpose CSV Data Without Losing the Headers. External instructions and every prose claim were not independently verified (F4). |
| [blog/what-is-a-bom-in-csv.md](blog/what-is-a-bom-in-csv.md) | Content-source review: frontmatter, heading structure and 6 internal link(s); title: What Is a BOM in CSV Files? (Byte Order Mark). External instructions and every prose claim were not independently verified (F4). |
| [blog/what-is-a-csv-header-row.md](blog/what-is-a-csv-header-row.md) | Content-source review: frontmatter, heading structure and 14 internal link(s); title: What Is a CSV Header Row? Conventions and Fixes. External instructions and every prose claim were not independently verified (F4). |
| [blog/what-is-a-flat-file.md](blog/what-is-a-flat-file.md) | Content-source review: frontmatter, heading structure and 11 internal link(s); title: What Is a Flat File? CSV, TSV, and Delimited Data Explained. External instructions and every prose claim were not independently verified (F4). |
| [blog/what-is-csv-file.md](blog/what-is-csv-file.md) | Content-source review: frontmatter, heading structure and 0 internal link(s); title: What is a CSV File? (Simple Explanation). External instructions and every prose claim were not independently verified (F4). |
| [blog/what-is-csv-quoting-escaping.md](blog/what-is-csv-quoting-escaping.md) | Content-source review: frontmatter, heading structure and 10 internal link(s); title: CSV Quoting and Escaping Explained Simply. External instructions and every prose claim were not independently verified (F4). |
| [blog/what-is-utf-8-encoding.md](blog/what-is-utf-8-encoding.md) | Content-source review: frontmatter, heading structure and 5 internal link(s); title: What Is UTF-8 Encoding? A Plain-Language Guide. External instructions and every prose claim were not independently verified (F4). |
| [docs/seo-growth-plan.md](docs/seo-growth-plan.md) | Reviewed product/content growth plan. Prioritize reliability and accurate capabilities before adding more overlapping landing pages (F4/F6). |
| [eslint.config.mjs](eslint.config.mjs) | Reviewed lint scope. Global set-state-in-effect exemption reduces signal; narrow it during component extraction. No change. |
| [next.config.mjs](next.config.mjs) | Reviewed static export, trailing slash, image handling, and webpack WASM settings. No server runtime required. |
| [package-lock.json](package-lock.json) | Compatible dependency updates completed; npm reported zero known vulnerabilities. Lockfile retains exact installation versions. |
| [package.json](package.json) | Added parser/Markdown dependencies, worker types and asset/host commands; verify now runs static checks separately from optional unit tests. |
| [postcss.config.js](postcss.config.js) | Reviewed small Tailwind/Autoprefixer configuration; no change. |
| [public/.htaccess](public/.htaccess) | Generated security headers and exact redirects from vercel.json with Apache directory/404 behavior. Live host configuration not checked. |
| [public/2b99c1ffce4d6c537b56bed52873a8a7.txt](public/2b99c1ffce4d6c537b56bed52873a8a7.txt) | Reviewed static search-verification marker and intended public location; no change. |
| [public/BingSiteAuth.xml](public/BingSiteAuth.xml) | Reviewed static search-verification marker and intended public location; no change. |
| [public/_headers](public/_headers) | Generated from the same header source as Vercel/Apache; verified file consistency. |
| [public/favicon.svg](public/favicon.svg) | Inventoried referenced static icon asset; no design or visual-render review in this code-only audit. |
| [public/google746c0df948a91617.html](public/google746c0df948a91617.html) | Reviewed static search-verification marker and intended public location; no change. |
| [public/icon.png](public/icon.png) | Inventoried referenced static icon asset; no design or visual-render review in this code-only audit. |
| [public/samples/errors/README.md](public/samples/errors/README.md) | Reviewed fixture index; corrected broken-quote example to diagnosis/manual correction instead of automatic repair. |
| [public/samples/errors/blank-records.csv](public/samples/errors/blank-records.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/duplicate-headers.csv](public/samples/errors/duplicate-headers.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/formula-cells.csv](public/samples/errors/formula-cells.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/inconsistent-columns.csv](public/samples/errors/inconsistent-columns.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/invalid-trailing-comma.json](public/samples/errors/invalid-trailing-comma.json) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/leading-zeros.csv](public/samples/errors/leading-zeros.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/ndjson-records.ndjson](public/samples/errors/ndjson-records.ndjson) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/semicolon-delimiter.csv](public/samples/errors/semicolon-delimiter.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/errors/unexpected-quote.csv](public/samples/errors/unexpected-quote.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/samples/sample.csv](public/samples/sample.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [public/tesseract/lang-data/eng.traineddata.gz](public/tesseract/lang-data/eng.traineddata.gz) | Vendored asset inventory only (10,923,060 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core-lstm.wasm](public/tesseract/tesseract-core-lstm.wasm) | Vendored asset inventory only (2,871,085 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core-lstm.wasm.js](public/tesseract/tesseract-core-lstm.wasm.js) | Vendored asset inventory only (3,954,181 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core-simd-lstm.wasm](public/tesseract/tesseract-core-simd-lstm.wasm) | Vendored asset inventory only (2,871,377 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core-simd-lstm.wasm.js](public/tesseract/tesseract-core-simd-lstm.wasm.js) | Vendored asset inventory only (3,954,569 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core-simd.wasm](public/tesseract/tesseract-core-simd.wasm) | Vendored asset inventory only (3,469,078 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core-simd.wasm.js](public/tesseract/tesseract-core-simd.wasm.js) | Vendored asset inventory only (4,751,193 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core.wasm](public/tesseract/tesseract-core.wasm) | Vendored asset inventory only (3,468,788 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/tesseract-core.wasm.js](public/tesseract/tesseract-core.wasm.js) | Vendored asset inventory only (4,750,805 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [public/tesseract/worker.min.js](public/tesseract/worker.min.js) | Vendored asset inventory only (111,162 bytes). Minified/generated code or binary data not decompiled or security-certified; provenance/update process needed (F10). |
| [scripts/audit-seo.mjs](scripts/audit-seo.mjs) | Reviewed static metadata/link audit; added tools directory to recognized routes and removed dead loop. Hardcoded route list can drift; results do not verify claims. |
| [scripts/interlink.py](scripts/interlink.py) | Reviewed article-link mutation; skips absent source articles before inserting links. Not invoked. |
| [scripts/submit-indexnow.mjs](scripts/submit-indexnow.mjs) | Reviewed sitemap parsing, batching, and submission options. No submissions made. |
| `scripts/test-batch.js` (removed) | Retired copied algorithms or source-pattern checks that did not establish application behavior. No tests run or added. |
| `scripts/test-reorder.js` (removed) | Retired copied algorithms or source-pattern checks that did not establish application behavior. No tests run or added. |
| `scripts/test-worker-logic.js` (removed) | Retired copied algorithms or source-pattern checks that did not establish application behavior. No tests run or added. |
| `scripts/verify-tools.js` (removed) | Retired copied algorithms or source-pattern checks that did not establish application behavior. No tests run or added. |
| [src/app/about/page.tsx](src/app/about/page.tsx) | Reviewed product/author content, metadata, and links; no code change. |
| [src/app/architecture/page.tsx](src/app/architecture/page.tsx) | Reviewed local file → worker → Blob description and file limits; consistent with intended structure. |
| [src/app/authors/chieyine-nelson/page.tsx](src/app/authors/chieyine-nelson/page.tsx) | Reviewed author metadata and profile links; no change. |
| [src/app/authors/happycsv-team/page.tsx](src/app/authors/happycsv-team/page.tsx) | Reviewed legacy team author page; article schema currently always points to the individual author. |
| [src/app/blog/[slug]/opengraph-image.tsx](src/app/blog/[slug]/opengraph-image.tsx) | Reviewed article lookup, static parameters, and generated image; no change. |
| [src/app/blog/[slug]/page.tsx](src/app/blog/[slug]/page.tsx) | Reviewed Markdown rendering and metadata. Heading extraction and live-demo embedding need cleanup (F8); author links are hardcoded. |
| [src/app/blog/page.tsx](src/app/blog/page.tsx) | Added uncategorized articles so every post remains discoverable; corrected card heading hierarchy. |
| [src/app/changelog/page.tsx](src/app/changelog/page.tsx) | Reviewed static release history; historical claims were not independently reverified. |
| [src/app/contact/page.tsx](src/app/contact/page.tsx) | Reviewed actual LinkedIn contact route; there is no contact form or backend. Corrected documentation to match. |
| [src/app/fix/[slug]/page.tsx](src/app/fix/[slug]/page.tsx) | Reviewed troubleshooting page, structured data, tool link, and samples. Content support claims still need alignment (F4). |
| [src/app/fix/page.tsx](src/app/fix/page.tsx) | Reviewed problem-page index and grouping; no change. |
| [src/app/guides/page.tsx](src/app/guides/page.tsx) | Reviewed curated guide navigation; no change. |
| [src/app/layout.tsx](src/app/layout.tsx) | Reviewed shared shell, metadata, theme bootstrap, skip link, and analytics. Removed misleading custom WebVitals instrumentation. |
| [src/app/manifest.ts](src/app/manifest.ts) | Reviewed static application manifest, names, colors, and icons; no change. |
| [src/app/not-found.tsx](src/app/not-found.tsx) | Reviewed recovery navigation and missing-route page; no change. |
| [src/app/opengraph-image.tsx](src/app/opengraph-image.tsx) | Reviewed default generated social image; no change. |
| [src/app/page.tsx](src/app/page.tsx) | Changed primary CTA to the tool finder and category links to the real directory sections; reviewed homepage composition. |
| [src/app/privacy/page.tsx](src/app/privacy/page.tsx) | Updated file/session storage and saved settings wording to match removal of automatic resume; records actual local activity metadata. |
| [src/app/robots.ts](src/app/robots.ts) | Reviewed crawler/sitemap configuration; no change. |
| [src/app/security/page.tsx](src/app/security/page.tsx) | Reviewed public local-processing and reporting statements. No browser/security certification established. |
| [src/app/sitemap.ts](src/app/sitemap.ts) | Reviewed dynamic route inventory and dates; generated content checked by static SEO audit. |
| [src/app/supported-browsers/page.tsx](src/app/supported-browsers/page.tsx) | Reviewed requirements. Browser support is a stated target, not a verified matrix in this audit. |
| [src/app/tool/[slug]/opengraph-image.tsx](src/app/tool/[slug]/opengraph-image.tsx) | Reviewed static parameter resolution and image content; no change. |
| [src/app/tool/[slug]/page.tsx](src/app/tool/[slug]/page.tsx) | Moved working interface directly after the page heading; collapsed guidance and resolves canonical tool guidance for alias pages. |
| [src/app/tools/page.tsx](src/app/tools/page.tsx) | Reviewed categorized registry directory; removed duplicate main-content ID and added anchor scroll spacing. |
| [src/components/Analytics.tsx](src/components/Analytics.tsx) | Strips query strings and fragments from analytics event URLs to avoid exposing retired setup parameters. |
| [src/components/ArticleSchema.tsx](src/components/ArticleSchema.tsx) | Reviewed escaped JSON-LD. Author name is variable but profile identity is fixed; generalize if multiple authors are introduced. |
| [src/components/Breadcrumbs.tsx](src/components/Breadcrumbs.tsx) | Reviewed navigation and escaped structured data; no change. |
| [src/components/ColumnReorder.tsx](src/components/ColumnReorder.tsx) | Removed duplicated local order state; controlled ordering callback and boundary guards. Now connected to the column tool. |
| [src/components/DataSummary.tsx](src/components/DataSummary.tsx) | Reviewed asynchronous worker inspection and summary rendering. Summary quality depends on worker inference; no change. |
| `src/components/DiffView.tsx` (removed) | Removed unused component; no application imports referenced it. |
| [src/components/EditablePreview.tsx](src/components/EditablePreview.tsx) | Rejects malformed CSV; keyboard editing; reports pending edits; shared safe export; applied edits feed subsequent processing. First 50 rows editable, remainder retained. |
| [src/components/FilePreview.tsx](src/components/FilePreview.tsx) | Clarifies preview row limit and that search covers only loaded preview rows; reviewed asynchronous preview handling. |
| [src/components/FileQueue.tsx](src/components/FileQueue.tsx) | Shows rejected additions; enforces per-file size and queue count; stops silent truncation and disables additions at capacity. |
| [src/components/Navbar.tsx](src/components/Navbar.tsx) | All tools now links to the directory; reviewed mobile/desktop navigation. |
| `src/components/PrivacyTrustPanel.tsx` (removed) | Removed unused repeated trust panel. |
| [src/components/ProcessingHistory.tsx](src/components/ProcessingHistory.tsx) | Reviewed bounded local history and validation. Stores filenames and sizes; privacy wording now explicitly reflects this. |
| `src/components/QuickActions.tsx` (removed) | Removed suggestions that reparsed files and navigated away without carrying the file; simplifies the working flow. |
| [src/components/RelatedArticles.tsx](src/components/RelatedArticles.tsx) | Made server-rendered to avoid serializing unnecessary article bodies into a client component. |
| [src/components/ResultPreview.tsx](src/components/ResultPreview.tsx) | Resets stale preview on new Blob; recognizes NDJSON, GeoJSON, VCF, and ICS text outputs. |
| [src/components/TableOfContents.tsx](src/components/TableOfContents.tsx) | Reviewed observer and anchor navigation. Raw Markdown extraction may disagree with rendered text (F8). |
| [src/components/TemplateManager.tsx](src/components/TemplateManager.tsx) | Excludes passwords and workbook metadata; cleans loaded templates; label added and delete control remains keyboard-visible. |
| [src/components/ThemeToggle.tsx](src/components/ThemeToggle.tsx) | Reviewed local theme preference and document class changes. Site-wide dark colors still require cleanup (F7). |
| [src/components/ToolFinder.tsx](src/components/ToolFinder.tsx) | Reports full match count and offers directory navigation instead of silently presenting six results as the complete set. |
| [src/components/ToolShell.tsx](src/components/ToolShell.tsx) | Reduced to the shared lifecycle; extracted settings/previews, typed options/messages, added deadlines and flow focus, and retained retry/cancellation. |
| [src/components/ToolShellLoader.tsx](src/components/ToolShellLoader.tsx) | Keyed tool instance by slug to prevent prior-tool workspace state leaking across route changes. |
| [src/components/TrackedProblemToolLink.tsx](src/components/TrackedProblemToolLink.tsx) | Reviewed fixed tool/problem analytics fields; no file content included. |
| [src/components/ValidationReport.tsx](src/components/ValidationReport.tsx) | Reviewed worker-driven quality reporting; findings are heuristics, not proof that all formats are valid. |
| `src/components/WebVitals.tsx` (removed) | Removed approximate custom timing instrumentation whose metric definitions were misleading. |
| [src/components/WorkflowStepper.tsx](src/components/WorkflowStepper.tsx) | Reviewed shared step presentation; no change. |
| [src/components/blog/LiveDelimiterDemo.tsx](src/components/blog/LiveDelimiterDemo.tsx) | Uses shared CSV export safety; Markdown embedding still needs semantic cleanup in the parent page (F8). |
| [src/lib/article-config.ts](src/lib/article-config.ts) | Reviewed topic/tool mapping; blog index now has fallback for posts missing from curated topics. |
| [src/lib/blog.ts](src/lib/blog.ts) | Reviewed Markdown loading, metadata fallback, read time, sorting, and related-post lookup; no change. |
| [src/lib/constants.ts](src/lib/constants.ts) | Reviewed centralized file, batch, preview, and editing limits; worker now imports shared limits. |
| [src/lib/contact-mapping.ts](src/lib/contact-mapping.ts) | Reviewed header aliases and CSV-to-vCard field detection; reverse importer has separate loss risks (F3). |
| [src/lib/export-safety.ts](src/lib/export-safety.ts) | Centralizes CSV serialization, formula-like header/value handling, unique headers, and explicit column order, including numeric-looking headers. |
| [src/lib/headings.ts](src/lib/headings.ts) | Markdown AST supplies one collision-safe heading list reused by article rendering and navigation. |
| [src/lib/json-flatten.ts](src/lib/json-flatten.ts) | Rejects ambiguous flattened paths and existing explode-index fields instead of overwriting; safe own-property assignment for prototype-like keys. |
| [src/lib/json-ld.ts](src/lib/json-ld.ts) | Reviewed script-safe JSON-LD escaping; reused correctly at call sites. |
| [src/lib/landing-pages.ts](src/lib/landing-pages.ts) | Inventoried 42 alias entries and metadata mappings; corrected selected encoding, delimiter, replacement, and formatting claims. Broader capability reconciliation remains (F4). |
| [src/lib/problem-pages-batch-five.ts](src/lib/problem-pages-batch-five.ts) | Reviewed troubleshooting metadata, tool/sample references, and selected claims; not an independent fact-check of every paragraph (F4). |
| [src/lib/problem-pages-batch-four.ts](src/lib/problem-pages-batch-four.ts) | Reviewed format-specific troubleshooting claims; XML, contacts, calendar and geospatial guidance overstates current converters (F1/F3/F4). |
| [src/lib/problem-pages-batch-three.ts](src/lib/problem-pages-batch-three.ts) | Reviewed troubleshooting metadata, tool/sample references, and selected claims; not an independent fact-check of every paragraph (F4). |
| [src/lib/problem-pages-batch-two.ts](src/lib/problem-pages-batch-two.ts) | Reviewed troubleshooting metadata, tool/sample references, and selected claims; not an independent fact-check of every paragraph (F4). |
| [src/lib/problem-pages.test.ts](src/lib/problem-pages.test.ts) | Inspected existing assertions and imported helpers/content. Not run or changed; does not establish end-to-end processing correctness (F9). |
| [src/lib/problem-pages.ts](src/lib/problem-pages.ts) | Shared capability details now accompany troubleshooting steps and cautions; quote repair and date guidance corrected. |
| [src/lib/registry.ts](src/lib/registry.ts) | Reviewed all 101 tool entries. Batch support and narrow-format descriptions now derive from the shared capability specification. |
| [src/lib/seo-content.ts](src/lib/seo-content.ts) | Replaced over 2,000 lines of duplicated behavioral copy with shared capability/guidance generation; retained curated related links. |
| [src/lib/tool-guidance.ts](src/lib/tool-guidance.ts) | Reviewed defaults and curated guidance; corrected dedupe and editor instructions to the actual controls and first-50-row behavior. |
| `src/lib/use-resume-session.ts` (removed) | Removed automatic IndexedDB file/password persistence and resume prompts; tool mount attempts legacy database deletion. |
| [src/lib/utils.ts](src/lib/utils.ts) | Reviewed byte formatting and class merging; clamps sub-byte values to the smallest unit instead of a negative unit index. |
| [src/lib/workers/worker.ts](src/lib/workers/worker.ts) | Replaced the monolithic worker with a thin typed dispatcher, input/output limits, and action-family handlers. |
| [src/styles/globals.css](src/styles/globals.css) | Added shared semantic palette use for literal page colors, visible focus, prose, and status surfaces. Browser/contrast validation not performed. |
| [src/types/parse-full-name.d.ts](src/types/parse-full-name.d.ts) | Reviewed narrow declaration shim for name parser; no change. |
| [tailwind.config.ts](tailwind.config.ts) | Registered shared ink, muted, paper, card, line, soft, and accent tokens. |
| [test-files/contacts.csv](test-files/contacts.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [test-files/find-replace-test.csv](test-files/find-replace-test.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [test-files/full-names.csv](test-files/full-names.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [test-files/orders.csv](test-files/orders.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [test-files/products.csv](test-files/products.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [test-files/with-duplicates.csv](test-files/with-duplicates.csv) | Read fixture contents and intended example shape; no execution. Deliberately malformed examples are retained where applicable. |
| [tsconfig.json](tsconfig.json) | Strict TypeScript enabled, but broad any types and DOM globals in worker source hide important mistakes (F1/F6). |
| [vercel.json](vercel.json) | Reviewed header policy and 16 redirects. Host-specific behavior is not portable automatically; actual deployed responses were not checked. |
| [verification/BingSiteAuth.xml](verification/BingSiteAuth.xml) | Reviewed verification marker; duplicate of the served public marker. Outside public/, this copy is not exported. |
| [verification/google746c0df948a91617.html](verification/google746c0df948a91617.html) | Reviewed verification marker; duplicate of the served public marker. Outside public/, this copy is not exported. |
| [vitest.config.mts](vitest.config.mts) | Inspected configuration only; no tests run or added. Coverage thresholds are not evidence of actual worker coverage (F9). |
| [src/lib/csv.ts](src/lib/csv.ts) | New shared single-pass CSV row streaming and meaningful parse-error handling, including valid single-column delimiter ambiguity. |
| [src/lib/tool-options.ts](src/lib/tool-options.ts) | Validated reusable settings by named key and value type; secrets and workbook metadata are excluded. |

## Additional implementation files

| File | Review and disposition |
| --- | --- |
| [ASSETS.md](ASSETS.md) | Reviewed configuration, documentation, or reproducible maintenance resource. |
| [public/tesseract/manifest.json](public/tesseract/manifest.json) | Reviewed configuration, documentation, or reproducible maintenance resource. |
| [scripts/sync-assets.mjs](scripts/sync-assets.mjs) | Reviewed configuration, documentation, or reproducible maintenance resource. |
| [scripts/sync-host-config.mjs](scripts/sync-host-config.mjs) | Reviewed configuration, documentation, or reproducible maintenance resource. |
| [src/components/tool/ConversionOptions.tsx](src/components/tool/ConversionOptions.tsx) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/components/tool/Field.tsx](src/components/tool/Field.tsx) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/components/tool/Previews.tsx](src/components/tool/Previews.tsx) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/components/tool/PrivacyOptions.tsx](src/components/tool/PrivacyOptions.tsx) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/components/tool/TableOptions.tsx](src/components/tool/TableOptions.tsx) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/components/tool/TransformOptions.tsx](src/components/tool/TransformOptions.tsx) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/components/tool/types.ts](src/components/tool/types.ts) | Extracted, typed setting fields or preview UI; source reviewed. |
| [src/lib/processing/analysis.ts](src/lib/processing/analysis.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/batch.ts](src/lib/processing/batch.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/binary.ts](src/lib/processing/binary.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/calendar.ts](src/lib/processing/calendar.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/cleaning.ts](src/lib/processing/cleaning.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/columns.ts](src/lib/processing/columns.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/contact-imports.ts](src/lib/processing/contact-imports.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/contacts.ts](src/lib/processing/contacts.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/context.ts](src/lib/processing/context.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/document-imports.ts](src/lib/processing/document-imports.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/formats.ts](src/lib/processing/formats.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/inspect.ts](src/lib/processing/inspect.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/limits.ts](src/lib/processing/limits.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/pdf-client.ts](src/lib/processing/pdf-client.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/runner.ts](src/lib/processing/runner.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/security.ts](src/lib/processing/security.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/shared.ts](src/lib/processing/shared.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/sql-import.ts](src/lib/processing/sql-import.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/table-io.ts](src/lib/processing/table-io.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/tables.ts](src/lib/processing/tables.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/text-pdf.ts](src/lib/processing/text-pdf.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/processing/values.ts](src/lib/processing/values.ts) | Typed action family or bounded parsing/processing helper; source reviewed. |
| [src/lib/tools/spec.ts](src/lib/tools/spec.ts) | Shared typed options, capabilities, defaults, batch/output behavior. |
| [src/lib/tools/types.ts](src/lib/tools/types.ts) | Shared typed options, capabilities, defaults, batch/output behavior. |
| [tsconfig.worker.json](tsconfig.worker.json) | Reviewed configuration, documentation, or reproducible maintenance resource. |
