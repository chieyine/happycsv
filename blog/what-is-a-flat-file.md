---
title: "What Is a Flat File? CSV, TSV, and Delimited Data Explained"
description: "A flat file stores data as plain-text rows and columns with no formulas or linked tables. Learn how CSV, TSV, and fixed-width files differ from Excel and SQL."
datePublished: 2026-08-22
dateModified: 2026-12-20
author: Chieyine Nelson
keywords: what is a flat file, flat file database, csv tsv difference, delimited text file
---

# What Is a Flat File? CSV, TSV, and Delimited Data Explained

> **Quick Answer (What is a flat file?):** A flat file is a plain-text data file (such as a CSV or TSV) that stores records in a single table of rows and columns with no formulas, formatting, or relational links to other tables.

A **flat file** stores tabular records as plain text with no hierarchy beyond simple rows and columns: no formulas, no stored data types, and no relational joins between separate tables. CSV is the flat file most people deal with every day, alongside TSV (tab-separated), pipe-delimited files, and older fixed-width bank extracts.

## What "flat" actually means in practice

Every record is laid out in a single two-dimensional grid. Where an Excel cell can hold a live formula like `=B2*1.2`, a flat file holds only the plain value `24`. Where a SQL database separates `Customers` and `Orders` into linked tables joined by customer ID, a flat export repeats the customer's name and email onto every single order row. That repetition looks verbose, yet it is precisely what makes plain text readable by any tool on earth.

## Flat file vs Excel workbook

| Feature | Excel (.xlsx) | Flat file (CSV / TSV) |
| --- | --- | --- |
| Formulas | Stores live formulas | Stores plain output values only |
| Data types | Tracks dates, numbers, currency, text | Everything is plain text characters |
| Tabs | Supports multiple sheets | One table per file |
| Portability | Requires spreadsheet software | Opens in any text editor or script |

Because flat files do not carry explicit column types, desktop spreadsheets try to guess them when you open the file. That guessing is why Excel silently deletes leading zeros off phone numbers or turns 16-digit IDs into scientific notation ([why Excel changes numbers](/blog/excel-changes-numbers/)). Inside a CSV, `00127` is just five characters with no label telling Excel it is text.

## CSV vs TSV vs pipe-delimited files

All delimited flat files follow the same concept, differing mainly in which character marks the boundary between columns:

- **Comma-separated (CSV)**: the universal default across web exports and CRMs. If a value itself contains a comma, quoting rules wrap that cell in double quotes ([CSV quoting rules explained](/blog/what-is-csv-quoting-escaping/)).
- **Tab-separated (TSV)**: popular in bioinformatics, Google Merchant feeds, and analytics dumps because normal text sentences rarely contain tab characters.
- **Pipe-delimited (`|`)**: still common in legacy enterprise, EDI, and banking pipes where commas and quotes appear everywhere inside descriptions.

Switching separators does not require hand-editing or risky text Find & Replace. Run [CSV Diagnostic](/tool/csv-diagnostic/) to confirm which separator an unfamiliar file uses, then switch cleanly between comma, tab, semicolon, and pipe with [Change CSV Delimiter](/tool/change-csv-delimiter/).

## When a flat file is the right tool

Flat files shine whenever data crosses boundaries between two unrelated systems that share no direct integration. They are ideal for manual handoffs, datasets small enough to export quickly but too large to copy-paste, and long-term text archives meant to remain readable thirty years from now without proprietary software. Once files grow beyond browser memory or demand multi-table updates, move them into a proper database ([CSV database import guide](/blog/import-csv-database/)).

## Three limits you will eventually hit

Keeping flat files simple means accepting three trade-offs, and knowing them early saves painful migrations later:

- **No safe concurrent writing**: if two apps append lines to one CSV at the same time, rows interleave and break the file. Databases use transactions and locks to stop that.
- **No built-in validation rules**: plain text will happily accept `-999999` inside an Age column or duplicate primary IDs without complaining. Checking must happen outside the file with tools like [CSV Validator](/tool/validate-csv/) and a solid cleanup pass ([how to clean CSV data](/blog/how-to-clean-csv-data/)).
- **No indexed lookups**: you can stream through rows top to bottom, yet asking for "orders joined to customer tier" means loading records into memory or moving into SQL.

## Where flat files came from

Flat files have been around far longer than modern relational databases. Mainframes in the 1960s passed fixed-length records between batch jobs on magnetic tape. Delimited text slowly took over because engineers could read rows straight on screen, and RFC 4180 in 2005 simply wrote down the common comma-quoting habits programs already shared. TSV held onto science and log pipelines, while pipe-delimited stayed put inside legacy ERP feeds nobody wanted to rebuild.

## Moving cleanly between formats

You can switch formats without leaving your browser:

- **Before Python analysis**: inspect headers and column types cleanly using our [pandas CSV preparation guide](/blog/prepare-csv-for-pandas/).
- **Into SQLite**: build a ready-to-run CREATE TABLE and INSERT `.sql` import script with [CSV to SQLite](/tool/csv-to-sqlite/).
- **Out of Excel workbooks**: flatten single or multi-tab spreadsheets cleanly via [Excel to CSV](/tool/excel-to-csv/) (or convert CSV straight into protected `.xlsx` sheets with [CSV to Excel](/tool/csv-to-excel/)).
- **Changing separators**: convert between comma, semicolon, tab, and pipe safely in [Change CSV Delimiter](/tool/change-csv-delimiter/).

## Summary

Flat files give up strict typing and multi-table constraints in exchange for unmatched portability. Treat CSV as the reliable envelope for moving data between systems, never as your production database, and validate structure and headers every time a file crosses between apps.

## Frequently asked questions

**What is an example of a flat file?**
A `.csv` customer export, `.tsv` tab-delimited log, or fixed-width payroll `.txt` file are all flat files because all records live inside one plain-text two-dimensional grid without relational links or formulas.

**What is the difference between a flat file and a relational database?**
A flat file repeats shared details on every row in one text table, whereas a relational database (like PostgreSQL or SQLite) splits entities into separate linked tables with enforced column types, indexes, and multi-user locking.
