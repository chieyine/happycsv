---
title: "Convert VCF vCard Contacts to CSV"
description: "Turn a VCF contact export into a spreadsheet-ready CSV for cleanup, deduplication, reporting, or migration."
date: 2026-08-11
author: Chieyine Nelson
keywords: vcf to csv, vcard to csv, export iphone contacts csv, convert contact file
---

# Convert VCF vCard Contacts to CSV

VCF files are convenient for moving contacts between address books, but a CSV is easier to inspect, deduplicate, and analyze. [VCF to CSV](/tool/vcf-to-csv/) extracts common fields such as name, first name, last name, phone, email, organization, title, and address.

Upload a `.vcf` file, review the detected rows, and download the resulting CSV. For a clean migration, run the result through [Remove Duplicates](/tool/remove-duplicates/) or [CSV Editor](/tool/csv-editor/) before importing it into another system.

Multiple vCards in one file become multiple rows. Custom properties are retained when they can be represented as CSV columns. The source file remains local to your browser.
