---
title: "What Is a BOM in CSV Files? (Byte Order Mark)"
description: "The UTF-8 BOM explained clearly: what those three invisible bytes at the start of a CSV do, when Excel needs them, and how they break Python scripts and SQL."
datePublished: 2026-08-22
dateModified: 2026-11-29
author: Chieyine Nelson
keywords: bom csv, byte order mark, utf-8 bom excel, ef bb bf, first column name weird characters
---

# What Is a BOM in CSV Files? (Byte Order Mark)

Open certain CSV files inside a hex viewer and you will spot three unexpected bytes right before the very first letter of your header row: `EF BB BF`. That invisible three-byte signature is called a **UTF-8 BOM** (Byte Order Mark). It acts like a small sticky note saying, "read these bytes as UTF-8." Whether that sticky note saves your day or breaks your script depends completely on which app opens the file next.

## When the BOM helps: Windows Excel

When you double-click a `.csv` file directly on Windows Excel, Excel ignores UTF-8 by default and falls back to your computer's local ANSI code page. A UTF-8 file *without* a BOM turns `José` into `JosÃ©` and mangles Naira, Euro, and Chinese characters on screen.

With a UTF-8 BOM sitting at the front, Windows Excel detects UTF-8 immediately and displays accents and international scripts cleanly. That is why HappyCSV includes an optional **"Add UTF-8 BOM for Windows Excel"** toggle inside [Excel to CSV](/tool/excel-to-csv/) and [Merge CSV Files](/tool/merge-csv/), and why tools like Salesforce and Shopify often export with BOMs enabled ([see our CSV encoding guide](/blog/fix-csv-encoding-issues/)).

## When the BOM breaks things: scripts, APIs, and strict databases

Outside desktop Excel, many backend tools treat those three bytes as literal junk characters stuck onto column one:

- **Python scripts**: opening a BOM file with plain `encoding="utf-8"` leaves `\ufeff` glued onto your first header name, turning `id` into `\ufeffid` and triggering mysterious `KeyError: 'id'` failures.
- **Database bulk loaders**: older Salesforce Data Loader versions and some SQL tools reject files that begin with BOM bytes instead of plain ASCII letters.
- **Strict JSON parsers**: a BOM sitting in front of `{` or `[` is invalid JSON in many strict API clients.
- **String comparisons**: `"id" === "\ufeffid"` evaluates to false even though both print as `id` in logs.

## How to check if your CSV has a BOM

Drop the file into [CSV Diagnostic](/tool/csv-diagnostic/) inside your browser. The report explicitly states whether a UTF-8 BOM is present alongside delimiter, row-shape, and duplicate header findings. Whenever column one behaves strangely in code while columns two and onward work fine, check for a BOM straight away.

## Keeping or stripping the BOM cleanly

Match the file to whoever opens it next:

- **For humans double-clicking in Windows Excel**: keep the BOM, or better yet convert straight to a proper `.xlsx` workbook via [CSV to Excel](/tool/csv-to-excel/) so accents and leading zeros stay safe without BOM trade-offs.
- **For Python scripts, databases, APIs, and CRMs that forbid BOM**: run the file through [Fix Encoding](/tool/fix-encoding/) or [Repair Broken CSV](/tool/repair-csv/) to write plain BOM-free UTF-8.

A simple rule you will never forget: **BOM for desktop Excel on Windows, no BOM for machines and code.**

## How to inspect BOM bytes locally

If you are already at a terminal or editor, checking takes five seconds:

- **macOS / Linux**: run `head -c 3 file.csv | xxd`; seeing `efbb bf` confirms a UTF-8 BOM sits at byte zero.
- **Python**: read with `encoding="utf-8-sig"` whenever user-uploaded files might come from Windows Excel; plain `"utf-8"` leaves `\ufeff` attached.
- **VS Code / Notepad++**: the bottom status bar explicitly displays `UTF-8 with BOM` versus plain `UTF-8`.

## How common tools react to a UTF-8 BOM

| Tool or Consumer | Behaviour with UTF-8 BOM |
| --- | --- |
| Windows Excel (double-click) | Reads UTF-8 accents and symbols cleanly |
| Python pandas (`read_csv`) | Strips BOM automatically since v0.19+ |
| Node `fs.readFile` + manual split | Leaves `\ufeff` glued onto first header |
| Strict JSON parsers | Fails parsing if BOM precedes `{` |
| PostgreSQL `COPY` | Older versions can embed `\ufeff` into header 1 |

Look at that table and you immediately understand the classic developer support ticket: "It opened perfectly in Excel on my laptop, why did the backend importer reject the exact same file?"

## Sort it out once at ingestion

Instead of chasing `\ufeffid` errors in ten different scripts later, standardise at the front door of your pipeline:

1. Check unfamiliar uploads inside [CSV Diagnostic](/tool/csv-diagnostic/) so BOM status is visible upfront.
2. Separate human exports (keep BOM or deliver `.xlsx`) from automated pipelines (strip BOM cleanly).
3. If an exporting CRM or ERP gives you an "Include BOM" checkbox inside export settings, pick the option matching your pipeline so you stop fixing files manually every week.

## Frequently asked questions

**How can I tell a BOM bug apart from wrong file encoding?**
A BOM error breaks *only* the very first column name (`\ufeffid`) while values across the rest of the file read cleanly. Wrong character encoding (such as Windows-1252 opened as UTF-8) mangles accented letters and symbols across the whole sheet (`JosÃ©`, `â‚¬`).

**Does a UTF-8 BOM slow down file loading or bloat size?**
No. It adds three single bytes at the very front of the file.

**Does UTF-16 still require a BOM?**
Yes. UTF-16 uses the BOM genuinely to mark Little Endian versus Big Endian byte order, so parsers depend on it there. The confusion only exists around UTF-8, where byte order does not vary.
