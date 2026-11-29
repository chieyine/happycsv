---
title: "CSV Line Endings: CRLF vs LF (and Why Imports Complain)"
description: "Windows CRLF, Unix LF, and old Mac CR line endings explained clearly: how mixed endings break row counts and joins, and how to normalise a CSV before importing."
datePublished: 2026-08-22
dateModified: 2026-11-29
author: Chieyine Nelson
keywords: crlf vs lf, csv line endings, windows unix newline, carriage return csv
---

# CSV Line Endings: CRLF vs LF (and Why Imports Complain)

Every line in a plain text file ends with an invisible control sequence marking where that row stops and the next row begins. Windows software normally writes two characters together, Carriage Return followed by Line Feed (`\r\n`, called **CRLF**). Linux, macOS, and cloud tooling write just Line Feed (`\n`, called **LF**). Very old Mac systems before OS X used a bare Carriage Return (`\r`, called **CR**). Once a spreadsheet bounces between a Windows laptop, a macOS editor, and a Linux script, it easily picks up a mix of all three.

## Where mismatched line endings cause trouble

- **Off-by-one row counts**: an unexpected trailing newline or stray `\r` can make reconciliation scripts count one extra blank row.
- **Hidden `\r` stuck onto cell values**: simple string splitters that only split on `\n` leave an invisible `\r` glued onto the last column of every row. To your eyes `"active"` and `"active\r"` look identical, yet database joins and VLOOKUP fail completely.
- **Strict SQL or ERP importers**: older loaders expecting uniform LF or CRLF reject files mid-import or throw row-shape warnings when lines switch style partway down.
- **Messy version-control diffs**: git shows every line as modified when teammates edit the same CSV under mismatched newline settings.

Because broken line endings often look identical to quoting or encoding bugs at first glance, start with our checklist on [diagnosing CSV file errors](/blog/diagnose-csv-file-errors/) rather than guessing blindly.

## Checking what line endings your CSV uses

Run the file through [CSV Diagnostic](/tool/csv-diagnostic/) right inside your browser. The report explicitly identifies CRLF versus LF line endings alongside delimiter, BOM bytes, and uneven row counts. If the report flags CRLF and your Linux loader insists on LF, you know the culprit in ten seconds.

## Normalising endings safely

Parsing and re-exporting a CSV through HappyCSV writes uniform endings cleanly without hand-editing raw text. Running through [Repair Broken CSV](/tool/repair-csv/), [Trim Whitespace](/tool/trim-whitespace/), or even loading and exporting inside [CSV Editor](/tool/csv-editor/) emits consistent line breaks. And if invisible trailing `\r` characters got baked inside parsed cell values themselves, run [Trim Whitespace](/tool/trim-whitespace/) to clear trailing control characters cell by cell without corrupting surrounding text.

## Which line ending should you pick?

Unless a legacy Windows importer explicitly demands CRLF, **LF (`\n`)** is the cleanest modern standard across web APIs, Postgres, pandas, and macOS/Linux scripts. RFC 4180 technically documented CRLF for strict HTTP interchange, yet modern parsers handle both smoothly as long as one file does not mix styles halfway down.

## Three real support headaches caused by line endings

1. **Joins that find zero matches**: keys sitting in the rightmost column end up carrying an invisible `\r`, so [Join CSV Files](/tool/join-csv/) sees zero overlap against clean reference IDs. Trimming whitespace ([CSV cleaning guide](/blog/how-to-clean-csv-data/)) clears it straight away.
2. **Row count mismatches after automated jobs**: missing the final trailing newline or hitting an old bare CR line causes downstream reconciliation totals to go off by one.
3. **Git diffs showing the whole file changed**: editing one price cell in Windows Notepad can rewrite 50,000 LF endings to CRLF, making code review impossible.

## Keeping line endings tidy across tools

- **Git repositories**: run `git config core.autocrlf input` on macOS/Linux so commits always normalise cleanly to LF.
- **Code editors**: VS Code shows `LF` or `CRLF` right on the bottom-right status bar so you can inspect or switch a small file in one click.
- **Windows-only ERPs**: when an old government or payroll portal explicitly demands CRLF, keep that conversion deliberate at the final step instead of mixing endings upstream.

## A clean check-and-fix workflow

1. Check current endings first inside [CSV Diagnostic](/tool/csv-diagnostic/).
2. Normalise structure through [Repair Broken CSV](/tool/repair-csv/) so quoting and line endings align cleanly.
3. Re-run [CSV Diagnostic](/tool/csv-diagnostic/) and verify the final row count matches your source file.

Pick one ending convention per pipeline, normalise incoming files at entry just like UTF-8 encoding, and this whole category of invisible import bugs disappears.

## Frequently asked questions

**What line ending should my API or script emit?**
Use LF (`\n`) with one trailing newline after the final row unless a documented Windows consumer specifically requires CRLF.

**Can one CSV legally contain mixed LF and CRLF lines?**
Many forgiving parsers will read it, yet strict database loaders and naive splitters trip on the mismatch. Keep the whole file uniform.

**Do bare CR (`\r`) files from classic Macs still show up?**
Occasionally yes, inside older accounting exports or legacy Mac Excel saves. Modern single-line readers treat the whole file as one giant row until you convert endings first.
