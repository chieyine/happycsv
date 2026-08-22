---
title: "What Is a Flat File? CSV, TSV, and Delimited Data Explained"
description: "Flat files defined simply: rows and columns in plain text, how they differ from spreadsheets and databases, when to use CSV vs TSV vs fixed-width."
datePublished: 2026-08-22
dateModified: 2026-08-22
author: Chieyine Nelson
keywords: what is a flat file, flat file database, csv tsv difference, delimited text file
---

# What Is a Flat File? CSV, TSV, and Delimited Data Explained

A **flat file** stores data as plain text with no structure beyond rows and columns — no formulas, no types, no relationships. CSV is the most famous example, but the family includes TSV (tab-separated), pipe-delimited, and ancient fixed-width formats still used by mainframes.

## What "flat" actually means

Everything is flattened into two dimensions. Where a spreadsheet cell can hold `=B2*1.2`, a flat file holds only the *result*: `24`. Where a database links orders to customers through foreign keys, a flat export repeats the customer's name on every order row. This repetition looks wasteful; it is the price of universal readability.

## Flat file vs spreadsheet

| Aspect | XLSX | CSV |
| --- | --- | --- |
| Formulas | Live calculations | Values only |
| Types | Dates, currency, text | Everything is text |
| One workbook | Multiple sheets | One table |
| Opens anywhere | Needs Excel-compatible app | Any editor on Earth |

The type-less nature causes the classic damages — Excel eating leading zeros or turning IDs into scientific notation ([why it happens](/blog/excel-changes-numbers)) — because a flat file never says "this column is an ID," only `00127`.

## CSV vs TSV vs other delimiters

Same idea, different separator character:

- **Comma** — the default everywhere; breaks when data contains commas (solved by [quoting rules](/blog/what-is-csv-quoting-escaping)).
- **Tab** — common in bioinformatics and log exports; survives commas naturally.
- **Pipe** — beloved in legacy enterprise pipelines.

Switching between them is mechanical: [Change CSV Delimiter](/tool/change-csv-delimiter) converts any variant to any other, and [CSV Diagnostic](/tool/csv-diagnostic) detects which one an unknown file uses.

## When flat files are the right tool

Handoffs between systems that will never agree on software. Datasets small enough to email but too big for copy-paste. Archives meant to outlive the application that made them. For everything larger or more relational, databases win — and our [import CSV to database](/blog/import-csv-database) guide covers that crossing.
## The limits you eventually hit

Flat files earn their simplicity by giving things up, and knowing which losses matter prevents painful migrations:

- **No concurrency**: two writers to one CSV corrupt it. Databases solve this with locking; flat files solve it by hoping.
- **No integrity rules**: nothing stops `balance: -999999` or a duplicate primary key. Validation moves outside the file — into tools like [Validate CSV](/tool/validate-csv) and the profiling workflow in [how to clean CSV data](/blog/how-to-clean-csv-data).
- **No partial reads with structure**: you can stream rows, but "give me orders joined to customers" means reading everything twice and matching in memory.

## A brief practical history

Flat files predate databases by decades — batch systems in the 1960s shipped magnetic tapes of fixed-length records between programs. Delimited text won because humans could read tapes' successors directly; RFC 4180 (2005) merely documented what everyone already did. TSV survives in bioinformatics where fields are gene names that never contain tabs; pipe-delimited persists wherever mainframe job output feeds modern pipelines unchanged.

## Converting in either direction

The common crossings, all browser-side:

- **Into analysis**: [prepare CSV for Pandas](/blog/prepare-csv-for-pandas) covers header hygiene and type inference before `read_csv`.
- **Into storage**: [CSV to SQLite](/tool/csv-to-sqlite) generates schema plus inserts in one pass.
- **Out of spreadsheets**: [Excel to CSV](/tool/excel-to-csv) flattens workbooks back down when a downstream tool rejects XLSX.
- **Between delimiters**: [Change CSV Delimiter](/tool/change-csv-delimiter) converts comma/tab/pipe variants without opening a text editor.

## The takeaway

Flat files trade structure for universality. Use them as the lingua franca between systems, not as the system itself — and validate at every border crossing, because plain text trusts everyone and verifies no one.
