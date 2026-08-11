---
title: "Convert NDJSON JSON Lines to CSV"
description: "Turn newline-delimited JSON records into a spreadsheet-ready CSV while flattening nested fields into predictable columns."
date: 2026-08-11
author: Chieyine Nelson
keywords: ndjson to csv, jsonl to csv, convert json lines, flatten ndjson
---

# Convert NDJSON JSON Lines to CSV

NDJSON stores one JSON object per line, which is convenient for logs and APIs but awkward to inspect in a spreadsheet. [NDJSON to CSV](/tool/ndjson-to-csv/) reads each line, flattens nested objects into dotted column names, and writes one CSV row per record.

The tool stops on malformed JSON and reports the line number so the source can be corrected instead of silently losing records. For the reverse workflow, use [CSV to NDJSON](/tool/csv-to-ndjson/).
