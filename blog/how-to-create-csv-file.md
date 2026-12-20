---
title: "How to Create a CSV File (Free Online Builder + Excel Guide)"
description: "Create a CSV file online in seconds with our browser-based table builder, or learn how to make a CSV in Excel, Google Sheets, and a plain text editor."
datePublished: 2025-12-05
dateModified: 2026-11-29
author: Chieyine Nelson
keywords: create csv file, make csv file, how to make a csv, create csv from excel
---

# How to Create a CSV File (Free Online Builder + Excel Guide)

> **Quick Answer (How to create a CSV file in Excel or online):** In Microsoft Excel, click **File > Save As**, pick **CSV UTF-8 (Comma delimited) (*.csv)** from the file type dropdown, and click **Save**. If you do not have Excel open, build your table directly in the browser tool below and download `my-data.csv` straight away.

So you need a CSV file. Maybe a system requires it for import, or you need to share data in a universal format.

Creating a CSV ([Comma Separated Values](/blog/csv-delimiters-explained/)) file is incredibly simple. You don't need fancy software. In fact, you can make one with the basic text editor already on your computer.

Here are the three best ways to create a CSV file, depending on what tools you have handy.

## Try It Now: Create a CSV File Online

Build headers and rows below, choose a delimiter, keep the Windows Excel UTF-8 BOM enabled if needed, and download `my-data.csv` immediately with zero server uploads.

```happycsv-demo-creator
```

## What is a CSV File?

Briefly: It's a plain text file where:

1. Each line is a row of data
2. Values are separated by commas
3. The first row usually contains headers

**Example:**

```
Name,Email,Phone
John,john@email.com,555-1234
Sarah,sarah@email.com,555-5678
```

That's it. No formatting, no formulas, just data.

## Method 1: Create CSV in Excel (or Google Sheets)

This is the most common method because it's easy to type data into a grid.

### Steps for Excel:

1. **Open Excel** and create a new blank workbook.
2. **Enter your data.**
   - Row 1: Type your headers (e.g., Name, Email, Phone).
   - Row 2+: Type your actual data.
3. **Click File > Save As.**
4. **Choose the location** to save.
5. **In the "Save as type" dropdown, select "CSV (Comma delimited) (\*.csv)".**
   - _Note: There might be multiple CSV options (Macintosh, MS-DOS). Standard "Comma delimited" is usually best._
6. **Click Save.**
7. Excel might warn you that some features (formatting, formulas) will be lost. **Click Yes.**

### Steps for Google Sheets:

1. **Open a Sheet** and enter your data.
2. **Click File > Download > [Comma Separated Values](/blog/csv-delimiters-explained/) (.csv).**
3. The file will download to your computer.

**Best for:**

- Creating lists manually
- Converting existing spreadsheet data
- When you want a visual grid interface

## Method 2: Create in a Text Editor

You don't need Excel. You can use Notepad (Windows), TextEdit (Mac), or any code editor (VS Code, Sublime).

### Steps:

1. **Open your text editor.**
2. **Type your headers** on the first line, separated by commas.
   - `Name,Email,Age`
3. **Press Enter** to go to the next line.
4. **Type your data**, matching the order of headers.
   - `John Smith,john@test.com,30`
5. **Repeat** for all rows.
6. **Save the file.**
   - **Windows (Notepad):** File > Save As. Name it `data.csv`. Select "All Files" in the type dropdown so it doesn't add .txt at the end.
   - **Mac (TextEdit):** Format > Make Plain Text (Shift+Cmd+T). Then File > Save. Name it `data.csv`.

**Important:**

- Do not put spaces after commas unless you want the space to be part of the data.
- If your data contains a comma (e.g., "Smith, John"), wrap that field in quotes: `"Smith, John"`.

**Best for:**

- Quick, small files
- Testing
- When you don't have Office installed

## Method 3: Generate Programmatically (For Developers)

If you have data in a database or code, don't type it out. Generate it.

### Python Example:

```python
import csv

data = [
    ['Name', 'Email', 'Age'],
    ['John Doe', 'john@example.com', 30],
    ['Jane Smith', 'jane@example.com', 25]
]

with open('output.csv', 'w', newline='') as file:
    writer = csv.writer(file)
    writer.writerows(data)
```

### JavaScript (Node.js) Example:

```javascript
const fs = require("fs");

const data = [
  "Name,Email,Age",
  "John Doe,john@example.com,30",
  "Jane Smith,jane@example.com,25",
].join("\n");

fs.writeFileSync("output.csv", data);
```

**Best for:**

- Automating data exports
- Handling large datasets
- Web applications

## Common Mistakes to Avoid

1. **Forgetting Headers:** Most systems expect the first row to be column names.
2. **Inconsistent Columns:** Make sure every row has the same number of commas.
   - Bad:
     ```
     Name,Email
     John,john@test.com,555-1234
     ```
     (Row 2 has 3 values, header has 2)
3. **Smart Quotes:** If using Word or TextEdit, ensure it doesn't auto-convert straight quotes (`"`) to curly quotes (`“`). CSVs need straight quotes.
4. **Wrong Encoding:** Always save as UTF-8 if you have special characters (accents, emojis). Excel sometimes saves as ANSI by default, which breaks these characters.

## The Bottom Line

Creating a CSV is a fundamental skill for data work.

- Use **Excel** for manual entry and comfort.
- Use a **Text Editor** for speed and raw control.
- Use **Code** for automation.

## Frequently asked questions

**How do I save a file as CSV in Excel without scrambling accents?**
Choose **CSV UTF-8 (Comma delimited) (*.csv)** under File > Save As in modern Excel instead of the legacy "CSV (Comma delimited)" ANSI option, or export with HappyCSV's UTF-8 BOM option enabled.

**How do I create a CSV file without Excel installed?**
Use the interactive CSV builder right at the top of this guide, Google Sheets (File > Download > Comma Separated Values `.csv`), or any plain text editor saved with a `.csv` extension.

**What should go on row one of a new CSV file?**
Always place unique, descriptive column headers (such as `name,email,city`) on row one, with data records starting on row two.

---

**Need to convert or edit your new CSV?** Open [CSV to Excel](/tool/csv-to-excel/) to export a formatted `.xlsx` workbook, or load larger datasets in the [CSV Editor](/tool/csv-editor/).
