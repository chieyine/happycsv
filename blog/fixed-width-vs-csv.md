---
title: "Fixed-Width vs CSV: What Fixed-Column Files Are and How to Convert"
seoTitle: "Fixed-Width vs CSV: What They Are and How to Convert"
description: "Fixed-width files explained simply: columns set by character positions instead of commas, where they still show up, and how to convert them to CSV safely."
datePublished: 2026-08-22
dateModified: 2026-11-29
author: Chieyine Nelson
keywords: fixed width file, fixed column text file, fwf to csv, mainframe export csv, cobol data file
---

# Fixed-Width vs CSV: What Fixed-Column Files Are and How to Convert

Open an old payroll run, bank clearing extract, or insurance statement and you might not see a single comma inside the file. Instead, every line sits neatly aligned with blank spaces padding each column out to an exact width:

```
NAME       ACCT      BALANCE
JOHN SMITH 001234    1250.00
ADA BYRON  009876     340.75
```

That format is called a **fixed-width** (or fixed-column) file. There is no comma or tab separating fields. Every column lives at exact character offsets, for example: Name sits in positions 1 to 10, Account occupies positions 12 to 17, and Balance fills positions 19 to 25. You cannot tell those boundaries safely from the file alone; they live outside the file inside a layout document provided by the system that exported it.

## Why legacy systems still emit fixed-width files

Mainframe and COBOL banking software standardised positional text records long before comma-separated exports took over. Clearing houses, pension funds, payroll processors, and government portals still produce fixed-width extracts today because the format never breaks on punctuation inside cell values. An amount like `1,250.00` needs zero escaping when that column always owns twenty-five fixed character slots.

## Why converting fixed-width takes a bit of care

To convert fixed-width cleanly to CSV without cutting names or numbers in half, you need the exact column position map. Guessing boundaries purely by staring at vertical spaces can work on very uniform numbers, yet breaks fast the moment a surname contains spaces like `VAN DER BERG` or two adjacent fields touch without a gap.

When converting an occasional fixed-width extract:

1. Pull the layout sheet from the vendor and write down each field's start and end character positions.
2. Slice each line at those exact character indices in Python (`pandas.read_fwf`), SQL staging, or a small script.
3. Write the sliced fields out as quoted CSV and double-check total row counts and sum totals.

Do bear in mind that some exports that look fixed-width at a glance are actually tab-separated or padded around another character. Run [CSV Diagnostic](/tool/csv-diagnostic/) right in your browser first to verify whether a file actually uses a hidden delimiter; if so, you can convert it in seconds using [Change CSV Delimiter](/tool/change-csv-delimiter/) without writing any slicing code.

## Moving data onward to modern tools

Modern databases ([database import guide](/blog/import-csv-database/)), Excel workbooks, CRM importers, and pandas all speak delimited CSV out of the box. Keep fixed-width only if a bank or partner clearing portal strictly requires that legacy input. Once you convert an extract to CSV, keep everything downstream in CSV rather than bouncing back and forth between formats.

## A worked conversion example

Suppose your layout sheet states: `NAME = characters 1 to 10`, `ACCT = characters 12 to 17`, `BALANCE = characters 19 to 25`:

```
JOHN SMITH 001234    1250.00
1234567890 123456    1234567
```

Slice characters 1 to 10 (`JOHN SMITH`), 12 to 17 (`001234`), and 19 to 25 (`   1250.00`), trim trailing and leading padding per sliced column, and emit `JOHN SMITH,001234,1250.00`.

Two small mistakes catch people out often here:

- **Leading zeros are part of the ID**: account `001234` must remain text in CSV, otherwise Excel turns it into `1234` ([why Excel changes numbers](/blog/excel-changes-numbers/)). Use [CSV to Excel](/tool/csv-to-excel/) if colleagues need an `.xlsx` workbook with leading zeros protected.
- **Trim only after slicing**: stripping extra spaces from the raw line before slicing shifts every character index after field one and scrambles the rest of the row silently.

## How to verify your converted CSV

Positional extraction either fails loudly with ugly broken rows or fails quietly by dropping the last digit off an account balance. Always run three checks before trusting the output:

1. Confirm data row count matches the source file line for line.
2. Compare summed numeric columns against any control total printed in the vendor batch summary.
3. Drop the finished CSV into [CSV Diagnostic](/tool/csv-diagnostic/) to confirm every single row parses with identical column counts.

## What to ask when a partner sends fixed-width

Always ask the sender for two things straight away: the **layout specification** (exact character offsets and data types) and a **control summary** (line count and amount total). With both documents, fixed-width converts predictably every time. Without them, you are left guessing offsets from whitespace and hoping nothing shifts.

## Frequently asked questions

**Can tools detect fixed-width column positions automatically?**
Only partially. Scripts can scan down lines looking for columns that always contain spaces, yet names with middle spaces or wide values that completely fill a slot easily fool automatic guesses. Always verify against the real layout spec.

**Why not simply ask the sender for a standard CSV instead?**
Definitely ask first. Most modern software already has a CSV export toggle, so fixed-width usually survives only on older mainframes or regulated settlement feeds that nobody wants to rewrite.

**Does fixed-width have any advantages over CSV?**
For older mainframe batch programs reading fixed byte offsets directly off tape or disk, positional records avoided quote parsing completely. For modern analytics, Excel, and web imports, CSV wins on every count.

**Do converted fields need CSV quotes?**
Only when a sliced string contains commas, quotes, or line breaks, matching normal CSV rules. If date strings arrive as raw `20260822` or `2026-08-22` text, standardise explicit ISO dates right after conversion in [Standardise Dates](/tool/standardize-dates/).
