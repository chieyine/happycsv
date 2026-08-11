---
title: "How to Join Two CSV Files by Column"
description: "Join CSV files by email, ID, SKU, or another shared column. Learn the difference between a CSV merge and a database-style join."
date: 2026-08-11
author: Chieyine Nelson
keywords: join csv files, merge csv by column, vlookup csv, xlookup csv, match csv files
---

# How to Join Two CSV Files by Column

Joining is different from merging. A merge stacks rows vertically; a join matches rows horizontally using a shared key such as an email address, customer ID, or SKU.

## Example

`customers.csv`:

```csv
customer_id,name
101,Ada Lovelace
102,Grace Hopper
```

`orders.csv`:

```csv
customer_id,total
101,120
102,95
```

A join produces one row per matching customer with both the customer and order columns.

## Join types

- A left join keeps every row from the first file.
- An inner join keeps only matching rows.
- A right join keeps every row from the second file.
- A full join keeps all rows and leaves unmatched cells blank.
- An anti join shows rows in the first file that have no match.

Open [Join CSV Files](/tool/join-csv/) to upload both files, choose the two key columns, and download the result. The operation runs in your browser, so the source files are not uploaded.

Before joining, trim whitespace and standardize casing in the key columns. `ada@example.com` and ` ada@example.com ` will not match until they are normalized.
