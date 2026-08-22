import { ToolSEO } from './seo-content';

export interface LandingPageConfig {
  slug: string;
  toolSlug: string;
  seo: ToolSEO;
  indexable?: boolean;
}

export const LANDING_PAGES: LandingPageConfig[] = [
  // ==========================================
  // E-COMMERCE PLATFORMS (Migrate & Manage)
  // ==========================================

  // Shopify
  {
    slug: 'convert-shopify-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Shopify CSV to Excel - View Product Data',
      metaDescription: 'Convert Shopify product and order CSV exports to Excel format. View your store data clearly. Files stay on your device.',
      howToSteps: ['Export your products or orders from Shopify as CSV', 'Upload the file here', 'Download as a formatted Excel file'],
      whyPoints: ['Readable Format - Fixes messy Shopify exports', 'Edit Products - Prepare for bulk edits', 'Sales Analysis - Analyze orders in Excel', 'Private - Customer data stays on your device', 'Free - No app subscription needed'],
      faqs: [{question: 'Will this work for product imports?', answer: 'Yes, you can convert to Excel to edit, then save back as CSV to import.'}, {question: 'Is customer data safe?', answer: 'Yes, 100% local processing. No data is uploaded.'}],
      relatedTools: ['excel-to-csv', 'split-large-file'],
      relatedArticles: ['shopify-product-csv']
    }
  },
  {
    slug: 'prepare-csv-for-shopify-import',
    toolSlug: 'repair-csv',
    indexable: false,
    seo: {
      h1Title: 'Prepare CSV for Shopify Import - Fix Formatting Errors',
      metaDescription: 'Fix common Shopify CSV import errors. Repair broken delimiters and quotes. Ensure your product import succeeds.',
      howToSteps: ['Upload your product CSV', 'Tool automatically fixes structural errors', 'Download clean CSV ready for Shopify'],
      whyPoints: ['Fix Import Errors - Avoid "Invalid CSV" messages', 'Standardize Format - Ensure correct encoding', 'Bulk Edits - Clean up description HTML', 'Fast - Process practical browser-sized exports', 'Secure - Your inventory data is safe'],
      faqs: [{question: 'What errors does it fix?', answer: 'It fixes unclosed quotes, bad delimiters, and encoding issues that cause Shopify imports to fail.'}, {question: 'Does it check required fields?', answer: 'No, it fixes the file structure. You still need to ensure you have the required Shopify columns.'}],
      relatedTools: ['fix-encoding', 'find-replace'],
      relatedArticles: ['shopify-product-csv', 'repair-broken-csv-files']
    }
  },

  // WooCommerce
  {
    slug: 'convert-woocommerce-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert WooCommerce CSV to Excel - Manage Products',
      metaDescription: 'Convert WooCommerce product exports to Excel. Edit your inventory in a spreadsheet.',
      howToSteps: ['Export products from WooCommerce', 'Upload CSV here', 'Download as Excel file'],
      whyPoints: ['Bulk Edit - Easier to edit in Excel', 'Fix Formatting - Clean up messy exports', 'Private - Store data stays local', 'Free - 100MB per-file limit'],
      faqs: [{question: 'Can I import back to Woo?', answer: 'Yes, save your Excel file as CSV after editing to import it back.'}],
      relatedTools: ['excel-to-csv', 'find-replace'],
      relatedArticles: ['import-products-woocommerce']
    }
  },
  {
    slug: 'clean-woocommerce-import-csv',
    toolSlug: 'trim-whitespace',
    seo: {
      h1Title: 'Clean WooCommerce Import CSV - Fix Import Errors',
      metaDescription: 'Remove whitespace and fix encoding for WooCommerce imports. Prevent product upload failures.',
      howToSteps: ['Upload your import CSV', 'Tool trims spaces and fixes encoding', 'Download clean file'],
      whyPoints: ['Prevent Errors - Fix invisible space issues', 'UTF-8 Ready - Ensures special characters work', 'Fast - Process large catalogs'],
      faqs: [{question: 'Why do my images fail to import?', answer: 'Sometimes invisible spaces in the URL column cause this. Trimming whitespace fixes it.'}],
      relatedTools: ['fix-encoding', 'repair-csv'],
      relatedArticles: ['import-products-woocommerce', 'fix-csv-encoding-issues']
    }
  },

  // Magento / Adobe Commerce
  {
    slug: 'convert-magento-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Magento CSV to Excel - Product Management',
      metaDescription: 'Convert complex Magento product CSVs to Excel. View attributes and inventory clearly.',
      howToSteps: ['Export from Magento System > Export', 'Upload CSV file', 'Download Excel workbook'],
      whyPoints: ['Handle Catalog Exports - Work with browser-sized files', 'Readable Attributes - View complex data', 'Private - Enterprise data stays local'],
      faqs: [{question: 'What file size is supported?', answer: 'Individual files are limited to 100MB. Larger exports can be split first, then converted in smaller parts.'}],
      relatedTools: ['split-large-file', 'json-to-csv'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },

  // Amazon Seller
  {
    slug: 'format-amazon-inventory-file',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Format Amazon Inventory File - Convert Flat File to Excel',
      metaDescription: 'Convert Amazon Seller Central flat files (CSV/TXT) to Excel. Edit your listings easily.',
      howToSteps: ['Download inventory report from Seller Central', 'Upload file here', 'Download as Excel'],
      whyPoints: ['Easier Editing - Excel is better for bulk changes', 'Fix Delimiters - Handles tab-delimited files', 'Secure - Sales data stays private'],
      faqs: [{question: 'Does it work with tab-delimited?', answer: 'Yes, it automatically detects tabs or commas.'}],
      relatedTools: ['excel-to-csv', 'find-replace'],
      relatedArticles: ['csv-delimiters-explained']
    }
  },

  // Etsy
  {
    slug: 'convert-etsy-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Etsy CSV to Excel - Analyze Sales',
      metaDescription: 'Convert Etsy order and listing CSVs to Excel. Analyze your shop performance offline.',
      howToSteps: ['Download CSV from Shop Manager', 'Upload to HappyCSV', 'Download Excel report'],
      whyPoints: ['Sales Analysis - Pivot tables in Excel', 'Tax Prep - Organize expenses', 'Private - Financial data is safe'],
      faqs: [{question: 'Can I combine monthly reports?', answer: 'Yes, use the Merge Files tool first.'}],
      relatedTools: ['merge-csv', 'standardize-dates'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },

  // ==========================================
  // CRM & SALES (Leads & Contacts)
  // ==========================================

  // Salesforce
  {
    slug: 'convert-salesforce-export-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Salesforce Export to Excel - Clean Report Data',
      metaDescription: 'Convert Salesforce CSV reports to Excel while preserving the source columns and values. Analyze your CRM export offline and privately.',
      howToSteps: ['Export report from Salesforce as Details Only (CSV)', 'Upload to HappyCSV', 'Download as clean Excel file'],
      whyPoints: ['Spreadsheet Output - Open the export as XLSX', 'Preserves Values - Keeps source columns and values', 'Clear Limit - Up to 100MB per input file', 'Private - Client data never leaves your device', 'Free - No desktop converter required'],
      faqs: [{question: 'What file size is supported?', answer: 'Individual files are limited to 100MB. Larger exports can be split first, then converted in smaller parts.'}, {question: 'Can I filter columns?', answer: 'Yes, use the Column Manager tool first if you want to remove columns.'}],
      relatedTools: ['column-manager', 'split-large-file'],
      relatedArticles: ['import-csv-to-salesforce']
    }
  },
  {
    slug: 'prepare-csv-for-salesforce-import',
    toolSlug: 'fix-encoding',
    seo: {
      h1Title: 'Prepare CSV for Salesforce Import - Fix Encoding (UTF-8)',
      metaDescription: 'Fix CSV encoding for Salesforce Data Loader. Convert to UTF-8 to prevent import errors.',
      howToSteps: ['Upload your import file', 'Tool converts to UTF-8 encoding', 'Download file compatible with Data Loader'],
      whyPoints: ['Prevent Errors - Fix "Invalid Encoding" errors', 'UTF-8 Standard - The required format for Salesforce', 'Preserve Characters - Keep accents and symbols', 'Fast - Process browser-sized exports', 'Secure - No data upload'],
      faqs: [{question: 'Why does Salesforce reject my file?', answer: 'Salesforce requires UTF-8 encoding. Excel often saves as ANSI, causing errors. This tool fixes that.'}, {question: 'Is this safe for sensitive leads?', answer: 'Yes, processing is local. We never see your data.'}],
      relatedTools: ['repair-csv', 'trim-whitespace'],
      relatedArticles: ['import-csv-to-salesforce', 'fix-csv-encoding-issues']
    }
  },

  // HubSpot
  {
    slug: 'clean-hubspot-import-csv',
    toolSlug: 'remove-duplicates',
    seo: {
      h1Title: 'Clean HubSpot Import CSV - Deduplicate Contacts',
      metaDescription: 'Remove duplicate contacts before importing to HubSpot. Clean your list to save on contact tier pricing.',
      howToSteps: ['Upload a contact-list CSV', 'Tool removes rows that are completely identical', 'Download the deduplicated list and review email-specific duplicates separately'],
      whyPoints: ['Save Money - Don\'t pay for duplicate contacts', 'Clean Data - Better segmentation', 'Private - Leads stay local'],
      faqs: [{question: 'Which duplicate is kept?', answer: 'The first completely identical row is kept. Rows with the same email but different values are not treated as duplicates.'}],
      relatedTools: ['trim-whitespace', 'case-converter'],
      relatedArticles: ['import-csv-to-hubspot', 'remove-duplicates-csv']
    }
  },
  {
    slug: 'split-hubspot-export',
    toolSlug: 'split-large-file',
    seo: {
      h1Title: 'Split HubSpot Export - Manage Large Contact Lists',
      metaDescription: 'Split large HubSpot contact exports into smaller files. Easier to open in Excel.',
      howToSteps: ['Export all contacts from HubSpot', 'Upload the large CSV', 'Split into files of 10,000 rows'],
      whyPoints: ['Excel Compatible - Avoid row limits', 'Manageable Chunks - Easier to share', 'Secure - No server upload'],
      faqs: [{question: 'Do I lose data?', answer: 'No, headers are preserved in every file.'}],
      relatedTools: ['csv-to-excel', 'column-manager'],
      relatedArticles: ['split-large-csv-files']
    }
  },

  // Zoho CRM
  {
    slug: 'format-zoho-crm-import',
    toolSlug: 'standardize-dates',
    seo: {
      h1Title: 'Format CSV for Zoho CRM - Fix Date Errors',
      metaDescription: 'Standardize dates for Zoho CRM import. Convert to YYYY-MM-DD to prevent import failures.',
      howToSteps: ['Upload import CSV', 'Tool fixes date formats', 'Download ready for Zoho'],
      whyPoints: ['Fix Imports - Date format is #1 error cause', 'Standardize - Unify mixed data', 'Fast - Instant fix'],
      faqs: [{question: 'What format does Zoho need?', answer: 'Zoho prefers YYYY-MM-DD or MM/DD/YYYY depending on settings. ISO format is safest.'}],
      relatedTools: ['fix-encoding', 'trim-whitespace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },

  // Pipedrive
  {
    slug: 'convert-pipedrive-export-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Pipedrive Export to Excel - Sales Reporting',
      metaDescription: 'Convert Pipedrive deal exports to Excel. Create custom sales reports offline.',
      howToSteps: ['Export deals from Pipedrive', 'Upload CSV', 'Download Excel file'],
      whyPoints: ['Better Reporting - Use Excel charts', 'Shareable - Send reports to management', 'Private - Deal data is safe'],
      faqs: [{question: 'Can I merge multiple pipelines?', answer: 'Yes, export each pipeline and use Merge Files tool.'}],
      relatedTools: ['merge-csv', 'column-manager'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },

  // ==========================================
  // ACCOUNTING & FINANCE
  // ==========================================

  // QuickBooks
  {
    slug: 'convert-bank-statement-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Bank Statement CSV to Excel - Format for Accounting',
      metaDescription: 'Convert bank statement CSV downloads to Excel. Format transactions for QuickBooks or Xero.',
      howToSteps: ['Download CSV from your bank', 'Upload here', 'Download as formatted Excel file'],
      whyPoints: ['Readable Layout - Easier to review transactions', 'Accounting Ready - Prepare for reconciliation', 'Secure - Financial data stays private', 'Universal - Works with all banks', 'Free - No subscription'],
      faqs: [{question: 'Is it safe for bank data?', answer: 'The file is processed in your browser memory. It is never sent to our servers.'}, {question: 'Can I merge multiple months?', answer: 'Yes. Use the Merge Files tool to combine multiple statement CSVs.'}],
      relatedTools: ['merge-csv', 'standardize-dates'],
      relatedArticles: ['import-transactions-quickbooks']
    }
  },
  {
    slug: 'convert-csv-to-qbo-format',
    toolSlug: 'standardize-dates',
    seo: {
      h1Title: 'Format CSV for QuickBooks - Fix Date Formats',
      metaDescription: 'Fix CSV date formats for QuickBooks import. Convert to standard format. Prevent import failures.',
      howToSteps: ['Upload your transaction CSV', 'Tool standardizes dates to YYYY-MM-DD', 'Download file ready for QBO'],
      whyPoints: ['Fix Date Errors - A common import problem', 'Standardize - Unify recognized date formats', 'Reviewable Output - Inspect the resulting CSV before import', 'Private - Secure financial processing', 'Fast - Local browser conversion'],
      faqs: [{question: 'What date format does QuickBooks need?', answer: 'It prefers MM/DD/YYYY or YYYY-MM-DD. This tool standardizes everything to ISO format.'}, {question: 'Can I remove empty rows too?', answer: 'Yes, use the Remove Empty Rows tool to clean up the file.'}],
      relatedTools: ['remove-empty-rows', 'trim-whitespace'],
      relatedArticles: ['import-transactions-quickbooks']
    }
  },

  // Xero
  {
    slug: 'prepare-xero-bank-feed-csv',
    toolSlug: 'column-manager',
    seo: {
      h1Title: 'Prepare CSV for Xero Bank Feed - Select Columns',
      metaDescription: 'Format CSV for Xero manual bank import. Select only Date, Amount, Payee, Description columns.',
      howToSteps: ['Upload bank CSV', 'Select only required columns', 'Download clean CSV for Xero'],
      whyPoints: ['Easy Import - Match Xero template', 'Remove Clutter - Delete bank metadata columns', 'Secure - Financial data stays local'],
      faqs: [{question: 'Which columns does Xero need?', answer: 'Date, Amount, Payee, Description, Reference are the standard ones.'}],
      relatedTools: ['standardize-dates', 'csv-to-excel'],
      relatedArticles: ['import-transactions-quickbooks']
    }
  },

  // Stripe
  {
    slug: 'convert-stripe-export-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Stripe Export to Excel - Revenue Analysis',
      metaDescription: 'Convert Stripe payout and transaction CSVs to Excel. Analyze fees and net revenue.',
      howToSteps: ['Export from Stripe Dashboard', 'Upload CSV', 'Download Excel workbook'],
      whyPoints: ['Analyze Fees - Calculate totals easily', 'Tax Prep - Organize payouts', 'Private - Financial data is safe'],
      faqs: [{question: 'Does it handle large Stripe exports?', answer: 'Yes, it processes large transaction histories efficiently.'}],
      relatedTools: ['split-large-file', 'merge-csv'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },

  // PayPal
  {
    slug: 'convert-paypal-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert PayPal CSV to Excel - Transaction History',
      metaDescription: 'Convert PayPal activity downloads to Excel. Format currency and dates for accounting.',
      howToSteps: ['Download Activity Report from PayPal', 'Upload CSV', 'Download Excel file'],
      whyPoints: ['Readable Reports - Better than raw CSV', 'Filter Data - Use Excel filters', 'Secure - No data upload'],
      faqs: [{question: 'Can I convert multiple currencies?', answer: 'The tool preserves the currency codes in the file.'}],
      relatedTools: ['merge-csv', 'standardize-dates'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },

  // ==========================================
  // EMAIL MARKETING (Lists & Segmentation)
  // ==========================================

  // Mailchimp
  {
    slug: 'clean-mailchimp-list',
    toolSlug: 'remove-duplicates',
    seo: {
      h1Title: 'Clean Mailchimp List - Remove Duplicates',
      metaDescription: 'Deduplicate Mailchimp contact lists. Remove duplicate emails to lower your monthly bill.',
      howToSteps: ['Export audience from Mailchimp', 'Upload to Remove Duplicates tool', 'Download clean list'],
      whyPoints: ['Lower Costs - Stop paying for dupes', 'Better Stats - Accurate open rates', 'Private - List stays local'],
      faqs: [{question: 'Does it check unsubscribed?', answer: 'It checks the email column. You should filter by status first if needed.'}],
      relatedTools: ['trim-whitespace', 'case-converter'],
      relatedArticles: ['clean-email-lists']
    }
  },
  {
    slug: 'format-csv-for-mailchimp-import',
    toolSlug: 'fix-encoding',
    seo: {
      h1Title: 'Format CSV for Mailchimp Import - Fix Encoding',
      metaDescription: 'Fix "Invalid File" errors in Mailchimp. Convert CSV to UTF-8 for successful import.',
      howToSteps: ['Upload your list', 'Convert to UTF-8', 'Import to Mailchimp'],
      whyPoints: ['Fix Upload Errors - #1 cause of failure', 'Preserve Names - Keep accents correct', 'Fast - Process large lists'],
      faqs: [{question: 'Why does Mailchimp say invalid file?', answer: 'Often due to wrong encoding (ANSI vs UTF-8) or bad delimiters.'}],
      relatedTools: ['repair-csv', 'trim-whitespace'],
      relatedArticles: ['clean-email-lists', 'fix-csv-encoding-issues']
    }
  },

  // Klaviyo
  {
    slug: 'convert-klaviyo-export-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Klaviyo Export to Excel - Segment Analysis',
      metaDescription: 'Convert Klaviyo segment exports to Excel. Analyze customer behavior and LTV.',
      howToSteps: ['Export segment from Klaviyo', 'Upload CSV', 'Download Excel file'],
      whyPoints: ['Deep Analysis - Use Excel formulas', 'Share Reports - Send to team', 'Private - Customer data safe'],
      faqs: [{question: 'Can I split large segments?', answer: 'Yes, use the Split Large File tool if the list is too big for Excel.'}],
      relatedTools: ['split-large-file', 'merge-csv'],
      relatedArticles: ['clean-email-lists']
    }
  },

  // Outlook / Google Contacts
  {
    slug: 'convert-outlook-csv-to-google-contacts',
    toolSlug: 'fix-encoding',
    seo: {
      h1Title: 'Convert Outlook CSV to Google Contacts - Fix Encoding',
      metaDescription: 'Fix Outlook CSV encoding for Google Contacts import. Solve garbled names and characters.',
      howToSteps: ['Export contacts from Outlook', 'Upload CSV here to fix encoding', 'Import the result into Google Contacts'],
      whyPoints: ['Fix Garbled Names - Solves the "" character issue', 'UTF-8 Conversion - Makes Outlook files compatible', 'Preserve Details - Keep all phone numbers/emails', 'Private - Contacts stay on your device', 'Simple - One click fix'],
      faqs: [{question: 'Why do my contacts look weird in Google?', answer: 'Outlook exports in ANSI encoding, but Google expects UTF-8. This tool converts it.'}, {question: 'Does it map fields?', answer: 'No, it fixes the file format. Google usually auto-detects the fields if the file is readable.'}],
      relatedTools: ['repair-csv', 'remove-duplicates'],
      relatedArticles: ['fix-csv-encoding-issues']
    }
  },
  {
    slug: 'merge-contact-lists-csv',
    toolSlug: 'merge-csv',
    seo: {
      h1Title: 'Merge Contact Lists - Combine CSV Contacts',
      metaDescription: 'Merge multiple contact-list CSV files into one combined table. Preserve every source column, then clean or deduplicate in a separate step.',
      howToSteps: ['Upload multiple contact CSVs', 'Tool combines them into one list', 'Download master contact file'],
      whyPoints: ['Unify Contacts - Bring CSV sources together', 'Exact Header Matching - Aligns columns that share the same name', 'Preserve Columns - Keeps differently named fields', 'Private - Personal data stays local', 'Clear Limits - Up to 50 files and 500MB combined'],
      faqs: [{question: 'Can I remove duplicates?', answer: 'Yes. After merging, use the Remove Duplicates tool on the Email column.'}, {question: 'What if columns have different names?', answer: 'The tool keeps all unique columns. You can use Column Manager afterwards to clean up.'}],
      relatedTools: ['remove-duplicates', 'column-manager'],
      relatedArticles: ['merge-multiple-csv-files', 'remove-duplicates-csv']
    }
  },

  // ==========================================
  // DEVELOPER & DATABASE
  // ==========================================

  // SQL & Databases
  {
    slug: 'convert-csv-to-mysql-insert',
    toolSlug: 'csv-to-sql',
    indexable: false,
    seo: {
      h1Title: 'Convert CSV to MySQL INSERT - Generate SQL Queries',
      metaDescription: 'Generate MySQL INSERT statements from CSV. Create bulk import scripts. Handle escaping and types.',
      howToSteps: ['Upload CSV data', 'Enter a valid table name', 'Download the SQL file and review it for your database dialect'],
      whyPoints: ['MySQL Compatible - Correct syntax and escaping', 'Bulk Inserts - Optimized for speed', 'Auto-Typing - Detects numbers vs strings', 'Private - Database data stays local', 'Free - Generate queries locally'],
      faqs: [{question: 'Does it handle NULLs?', answer: 'Missing values become NULL; empty CSV cells remain empty strings.'}, {question: 'Can I change the table name?', answer: 'Yes, you can specify a validated target table name.'}],
      relatedTools: ['csv-to-json', 'excel-to-csv'],
      relatedArticles: ['generate-sql-insert-from-csv', 'import-csv-database']
    }
  },
  {
    slug: 'convert-csv-to-postgresql-insert',
    toolSlug: 'csv-to-sql',
    indexable: false,
    seo: {
      h1Title: 'Convert CSV to PostgreSQL INSERT - Generate SQL',
      metaDescription: 'Generate PostgreSQL INSERT statements from CSV. Create migration scripts. Handle Postgres types.',
      howToSteps: ['Upload CSV data', 'Select SQL output', 'Download .sql file'],
      whyPoints: ['Postgres Ready - Compatible syntax', 'Bulk Loading - Efficient queries', 'Safe - Correctly escapes strings', 'Private - Secure data handling', 'Free - 100MB per-file limit'],
      faqs: [{question: 'Is it better than COPY command?', answer: 'COPY is faster for large files, but INSERT statements are more portable and easier to debug for smaller datasets.'}, {question: 'Does it handle boolean values?', answer: 'Yes, true/false strings are handled correctly.'}],
      relatedTools: ['csv-to-json', 'excel-to-csv'],
      relatedArticles: ['generate-sql-insert-from-csv', 'import-csv-database']
    }
  },
  {
    slug: 'convert-csv-to-sqlite-insert',
    toolSlug: 'csv-to-sql',
    indexable: false,
    seo: {
      h1Title: 'Convert CSV to SQLite INSERT - Mobile Dev Tool',
      metaDescription: 'Generate SQLite INSERT statements from CSV. Populate mobile app databases.',
      howToSteps: ['Upload CSV', 'Download SQL script', 'Run in SQLite'],
      whyPoints: ['Mobile Ready - Populate Android/iOS DBs', 'Lightweight - Clean SQL output', 'Private - Code stays local'],
      faqs: [{question: 'Does it work with Room/CoreData?', answer: 'Yes, you can use the generated SQL to pre-populate your app database.'}],
      relatedTools: ['json-to-csv', 'minify-json'],
      relatedArticles: ['generate-sql-insert-from-csv']
    }
  },

  // JSON & APIs
  {
    slug: 'convert-json-array-to-csv',
    toolSlug: 'json-to-csv',
    seo: {
      h1Title: 'Convert JSON Array to CSV - Developer Tool',
      metaDescription: 'Convert a JSON array of flat objects to CSV format. Export compatible API responses to a spreadsheet locally and privately in your browser.',
      howToSteps: ['Upload a JSON array of flat objects', 'Tool converts object properties into CSV columns', 'Download the CSV and review nested values'],
      whyPoints: ['Array Support - Converts arrays of flat objects', 'Header Creation - Uses object keys as columns', 'Clear Limits - Up to 100MB per input file', 'Private - Code stays local', 'Free - No API calls'],
      faqs: [{question: 'Does it flatten nested objects?', answer: 'No. Flatten nested objects before conversion if you need separate CSV columns.'}, {question: 'What JSON works best?', answer: 'A top-level array containing objects with consistent primitive-valued keys works best.'}],
      relatedTools: ['csv-to-json', 'minify-json'],
      relatedArticles: ['convert-json-to-csv']
    }
  },
  {
    slug: 'minify-geojson',
    toolSlug: 'minify-json',
    seo: {
      h1Title: 'Minify GeoJSON - Compress Map Data',
      metaDescription: 'Remove insignificant whitespace from GeoJSON while preserving the parsed geometry and properties. The file is processed locally in your browser.',
      howToSteps: ['Upload GeoJSON file', 'Tool removes whitespace', 'Download optimized file'],
      whyPoints: ['Reduce Size - Make maps load faster', 'Valid GeoJSON - Structure remains valid', 'Coordinate Precision - Keeps data intact', 'Large Files - Handle large map datasets', 'Private - Map data stays local'],
      faqs: [{question: 'Will it change coordinates?', answer: 'The tool parses and serializes the JSON without deliberately changing coordinate values. Validate the output in your map workflow before replacing the source.'}, {question: 'How much space does it save?', answer: 'Savings depend on how much indentation and whitespace the source contains. Already minified files may become only slightly smaller.'}],
      relatedTools: ['json-to-csv', 'csv-to-json'],
      relatedArticles: ['convert-json-to-csv']
    }
  },
  {
    slug: 'format-json-file',
    toolSlug: 'prettify-json',
    seo: {
      h1Title: 'Format JSON Files Online - Pretty Print JSON',
      metaDescription: 'Format JSON files online with pretty printing and consistent indentation. Make minified data readable again.',
      howToSteps: ['Upload JSON file', 'Tool formats it with indentation', 'Download the readable file'],
      whyPoints: ['Readable Output - Consistent indentation', 'Valid JSON - Structure is preserved', 'Private - Data stays local'],
      faqs: [{question: 'Is it minified?', answer: 'No, this tool produces human-readable JSON. Use Minify JSON if you want compression.'}],
      relatedTools: ['minify-json', 'json-to-csv'],
      relatedArticles: ['convert-json-to-csv']
    }
  },

  // ==========================================
  // SPECIFIC FILE OPERATIONS
  // ==========================================

  // Splitting
  {
    slug: 'split-text-file-by-lines',
    toolSlug: 'split-large-file',
    seo: {
      h1Title: 'Split CSV by Lines - Break Large Exports',
      metaDescription: 'Split large CSV files by row count. Break exports into smaller chunks for sharing or spreadsheet imports.',
      howToSteps: ['Upload a CSV export', 'Choose rows per file (for example, 1,000)', 'Download the ZIP of CSV parts'],
      whyPoints: ['Handle Large Exports - Work with browser-sized CSVs', 'Custom Size - You control rows per file', 'Local Processing - Individual files up to 100MB', 'Private - Sensitive data stays local', 'Simple - No desktop software required'],
      faqs: [{question: 'Does it work on .txt files?', answer: 'This page is for CSV files. Convert a text file to CSV first if it contains tabular data.'}, {question: 'Is there a size limit?', answer: 'Individual input files are limited to 100MB. Processing also depends on your device memory.'}],
      relatedTools: ['split-by-column', 'merge-csv'],
      relatedArticles: ['split-large-csv-files']
    }
  },
  {
    slug: 'split-csv-by-date',
    toolSlug: 'split-by-column',
    seo: {
      h1Title: 'Split CSV by Exact Date Value',
      metaDescription: 'Group CSV rows into separate files using the exact values in a date column. Standardize dates first if equivalent dates use different text formats.',
      howToSteps: [
        'Upload your CSV file containing a date column',
        'Select the date column to split by',
        'Download a ZIP file with separate CSVs for each date'
      ],
      whyPoints: [
        'Exact grouping - Each distinct date value becomes an output file',
        'Automatic Naming - Files named by date (e.g., 2023-01-01.csv)',
        'Batch Output - Get hundreds of files in one ZIP',
        'Preserves Data - Headers and row content kept intact',
        'Fast - Split browser-sized exports into practical chunks'
      ],
      faqs: [
        {
          question: 'Can I split by Month instead of Day?',
          answer: 'The tool splits by the exact value in the cell. To split by month, first use the "Standardize Dates" tool or edit your date column to be YYYY-MM format.'
        },
        {
          question: 'What date formats are supported?',
          answer: 'Any text format works! The tool groups rows that have the exact same text in the selected column.'
        },
        {
          question: 'Is there a limit on the number of dates?',
          answer: 'The number of output files depends on the unique dates in your data.'
        }
      ],
      relatedTools: ['standardize-dates', 'split-large-file'],
      relatedArticles: ['split-large-csv-files']
    }
  },
  {
    slug: 'split-csv-by-email-domain',
    toolSlug: 'split-by-column',
    seo: {
      h1Title: 'Split CSV by Email Domain - Segment Users',
      metaDescription: 'Split user lists by email domain (gmail, yahoo, company). Create segmented lists.',
      howToSteps: ['Upload CSV with email column', 'Select email column', 'Download ZIP of segmented lists'],
      whyPoints: ['Segment Users - Group by company or provider', 'Clean Lists - Isolate temporary emails', 'Private - Data stays local'],
      faqs: [{question: 'Does it extract the domain?', answer: 'Currently it splits by the full value. You would need a "Domain" column first. We recommend using Excel to extract domain before splitting.'}],
      relatedTools: ['split-large-file', 'merge-csv'],
      relatedArticles: ['clean-email-lists']
    }
  },

  // Merging
  {
    slug: 'merge-excel-files-online',
    toolSlug: 'merge-csv',
    seo: {
      h1Title: 'Merge Excel Files - Combine XLSX Workbooks',
      metaDescription: 'Merge multiple Excel (.xlsx) files into one master file. Combine workbooks and sheets in your browser. Files stay on your device.',
      howToSteps: [
        'Select multiple Excel (.xlsx) files to upload',
        'Tool automatically extracts data from the first sheet of each file',
        'Download one combined master CSV file'
      ],
      whyPoints: [
        'Combine Workbooks - Merge up to 50 Excel files at once',
        'Auto-Header Matching - Aligns columns automatically',
        'No Copy-Pasting - Save hours of manual work',
        'processed locally in your browser - Financial data never leaves your device',
        'Works on Mac & Windows - Browser-based compatibility'
      ],
      faqs: [
        {
          question: 'Can I merge Excel and CSV files together?',
          answer: 'Yes. You can mix .xlsx and .csv files in the same batch. The tool handles both formats correctly.'
        },
        {
          question: 'Does it merge all sheets?',
          answer: 'Currently, it merges the *first* sheet of each Excel workbook. To merge all sheets from one workbook, use the "Excel to CSV" tool first.'
        },
        {
          question: 'Do columns need to be in the same order?',
          answer: 'No. We match columns by name, so even if "Email" is column A in one file and column Z in another, they will align correctly.'
        }
      ],
      relatedTools: ['excel-to-csv', 'split-large-file'],
      relatedArticles: ['merge-multiple-csv-files', 'convert-excel-to-csv']
    }
  },
  {
    slug: 'merge-excel-sheets-into-one',
    toolSlug: 'excel-to-csv',
    seo: {
      h1Title: 'Merge Excel Sheets into One - Combine Tabs',
      metaDescription: 'Combine all sheets in an Excel workbook into one table. Merge tabs in your browser.',
      howToSteps: ['Upload Excel file', 'Select "Merge All Sheets" mode', 'Download combined CSV'],
      whyPoints: ['Combine Tabs - No more copy-pasting sheets', 'Add Sheet Name - Tracks source of each row', 'Fast - Process complex workbooks', 'Private - Excel data stays local', 'Free - No Excel license needed'],
      faqs: [{question: 'How do I know which sheet data came from?', answer: 'The tool adds a "_SHEET" column with the name of the original tab.'}, {question: 'Does it handle different columns?', answer: 'Yes, it unions all columns found across all sheets.'}],
      relatedTools: ['merge-csv', 'csv-to-excel'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },
  {
    slug: 'combine-csv-files-in-folder',
    toolSlug: 'merge-csv',
    seo: {
      h1Title: 'Combine CSV Files in Folder - Bulk Merge',
      metaDescription: 'Combine all CSV files from a folder into one. Bulk merge tool.',
      howToSteps: ['Select all files in your folder', 'Drag and drop them here', 'Download combined master file'],
      whyPoints: ['Bulk Processing - Handle up to 50 files', 'No Scripting - Easier than a custom command-line workflow', 'Private - Secure local processing'],
      faqs: [{question: 'Is there a file limit?', answer: 'You can merge up to 50 files at once in the browser.'}],
      relatedTools: ['split-large-file', 'excel-to-csv'],
      relatedArticles: ['merge-multiple-csv-files']
    }
  },

  // Cleaning
  {
    slug: 'remove-blank-lines-from-text-file',
    toolSlug: 'remove-empty-rows',
    seo: {
      h1Title: 'Remove Empty Rows from CSV - Clean Exports',
      metaDescription: 'Remove empty rows from CSV files. Clean exports and lists while preserving the order of your data.',
      howToSteps: ['Upload a CSV file', 'The tool removes rows with no data', 'Download the cleaned CSV'],
      whyPoints: ['Clean Exports - Remove empty data rows', 'Preserve Order - Remaining rows stay in place', 'Fast - Process browser-sized files', 'Private - Data stays local', 'Free - 100MB per-file limit'],
      faqs: [{question: 'Does it remove rows with just spaces?', answer: 'Yes, rows containing only whitespace are considered empty and removed.'}, {question: 'Does it change the order?', answer: 'No, the order of non-empty rows is preserved exactly.'}],
      relatedTools: ['trim-whitespace', 'find-replace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },
  {
    slug: 'remove-spaces-from-excel-cells',
    toolSlug: 'trim-whitespace',
    seo: {
      h1Title: 'Remove Spaces from Excel Cells - Trim Whitespace',
      metaDescription: 'Remove leading and trailing spaces from Excel/CSV data. Fix VLOOKUP errors caused by spaces.',
      howToSteps: ['Save Excel as CSV', 'Upload to Trim Whitespace tool', 'Download clean file'],
      whyPoints: ['Fix VLOOKUPs - Spaces often break matches', 'Clean Data - Remove invisible characters', 'All Cells - Trims entire sheet', 'Private - Data stays local', 'Free - No macros needed'],
      faqs: [{question: 'Why do my VLOOKUPs fail?', answer: 'Often because of invisible spaces at the end of cells. Trimming fixes this.'}, {question: 'Does it remove spaces between words?', answer: 'No, "New York" stays "New York". It only removes spaces at the start/end.'}],
      relatedTools: ['remove-empty-rows', 'find-replace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },
  {
    slug: 'capitalize-names-in-csv',
    toolSlug: 'case-converter',
    seo: {
      h1Title: 'Capitalize Names in CSV - Title Case Converter',
      metaDescription: 'Capitalize first letters of names in CSV. Convert to Title Case. Fix shouting (ALL CAPS) text.',
      howToSteps: ['Upload CSV with names', 'Select "Title Case"', 'Download fixed CSV'],
      whyPoints: ['Fix Names - "john doe" -> "John Doe"', 'Fix Caps - "JANE DOE" -> "Jane Doe"', 'Smart - Keeps special characters', 'Private - Contact list stays local', 'Free - 100MB per-file limit'],
      faqs: [{question: 'Does it handle Mc/Mac names?', answer: 'It applies standard Title Case. Complex names like "McDonald" might need manual review.'}, {question: 'Can I apply to just one column?', answer: 'Currently it applies to the whole file. Use Column Manager to split if needed.'}],
      relatedTools: ['trim-whitespace', 'find-replace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },
  {
    slug: 'find-duplicates-in-excel-column',
    toolSlug: 'remove-duplicates',
    seo: {
      h1Title: 'Find Duplicates in Excel Column - Dedupe List',
      metaDescription: 'Find and remove duplicates in Excel/CSV columns. Deduplicate email lists. Keep unique values.',
      howToSteps: ['Save Excel as CSV', 'Upload to Remove Duplicates tool', 'Download unique list'],
      whyPoints: ['Dedupe Lists - Clean email/contact lists', 'First Match - Keeps original entry', 'Fast - Process large lists', 'Private - Secure data handling', 'Free - 100MB per-file limit'],
      faqs: [{question: 'Does it check all columns?', answer: 'Yes, it checks the entire row for uniqueness.'}, {question: 'Can I see the duplicates?', answer: 'Currently it removes them. To see them, use the Compare Files tool against the original.'}],
      relatedTools: ['compare-files', 'split-by-column'],
      relatedArticles: ['remove-duplicates-csv']
    }
  },
  {
    slug: 'replace-text-in-multiple-files',
    toolSlug: 'find-replace',
    seo: {
      h1Title: 'Replace Text in Multiple Files - Batch Find & Replace',
      metaDescription: 'Find and replace text across multiple CSV files at once. Batch edit headers or values.',
      howToSteps: ['Upload multiple CSV files', 'Enter Find and Replace text', 'Download updated files (ZIP)'],
      whyPoints: ['Batch Editing - Fix 50 files at once', 'Rename Headers - Standardize columns', 'Clean Data - Fix typos globally', 'Private - Files stay local', 'Free - No software to install'],
      faqs: [{question: 'Can I rename columns this way?', answer: 'Yes. If you find "OldName" and replace with "NewName", it will update headers too.'}, {question: 'Is it case sensitive?', answer: 'Yes, the search is case sensitive.'}],
      relatedTools: ['case-converter', 'column-manager'],
      relatedArticles: ['find-and-replace-in-csv']
    }
  },
  {
    slug: 'convert-excel-to-pipe-delimited',
    toolSlug: 'excel-to-csv',
    indexable: false,
    seo: {
      h1Title: 'Convert Excel to Pipe Delimited Text',
      metaDescription: 'Convert Excel to pipe-separated values (PSV). Export data with custom delimiters.',
      howToSteps: ['Upload Excel file', 'Convert to CSV', 'Use Find & Replace to change commas to pipes'],
      whyPoints: ['Custom Delimiters - Create PSV files', 'Legacy Systems - Support older mainframes', 'Private - Secure processing', 'Free - 100MB per-file limit', 'Easy - Simple workflow'],
      faqs: [{question: 'Can I output directly to pipe?', answer: 'Currently we output CSV (comma). You can use our Find & Replace tool to swap commas for pipes |.'}, {question: 'Is it compatible with dataloaders?', answer: 'Yes, pipe delimited is often used for bulk data loading.'}],
      relatedTools: ['find-replace', 'csv-to-excel'],
      relatedArticles: ['csv-delimiters-explained']
    }
  },
  {
    slug: 'convert-large-csv-to-json',
    toolSlug: 'csv-to-json',
    seo: {
      h1Title: 'Convert Large CSV to JSON',
      metaDescription: 'Convert large CSV files to JSON with predictable browser processing. Local and limited to 100MB per file.',
      howToSteps: [
        'Upload your CSV file (up to 100MB)',
        'Review the generated JSON in your browser',
        'Download the resulting JSON file'
      ],
      whyPoints: [
        '100MB Per-File Limit - Clear limits for reliable browser processing',
        'No Server Uploads - Faster because data stays local',
        'Predictable - Clear limits help avoid browser overload',
        'Developer Ready - Generates valid JSON arrays',
        'No account - No "Pro" plan needed for large files'
      ],
      faqs: [
        {
          question: 'How big of a file can I convert?',
          answer: 'Individual files are limited to 100MB. If an export is larger, split it into smaller files before converting.'
        },
        {
          question: 'Will my browser crash?',
          answer: 'Large conversions can use substantial browser memory because the parsed rows and JSON output are held locally. Close other tabs, use a capable device, and split the CSV first if needed.'
        },
        {
          question: 'Is it faster than Python?',
          answer: 'For many browser-sized files, it is convenient because you do not need to install scripts or libraries. Processing time depends on your device and file size.'
        }
      ],
      relatedTools: ['split-large-file', 'json-to-csv'],
      relatedArticles: ['csv-to-json', 'split-large-csv-files']
    }
  }
];

export const getLandingPage = (slug: string) => LANDING_PAGES.find(p => p.slug === slug);

// A landing page is indexable only when BOTH conditions hold:
//   1. its slug is allowlisted in INDEXABLE_LANDING_PAGES below (the gate), and
//   2. no per-page `indexable: false` veto is set (the kill switch).
// Adding `indexable: true` to a page does nothing on its own — it must also be
// added to the Set. The remaining variants stay out of the sitemap and carry
// noindex to avoid doorway-page overlap.
const INDEXABLE_LANDING_PAGES = new Set([
  'convert-json-array-to-csv',
  'minify-geojson',
  'split-csv-by-date',
  'merge-excel-files-online',
  'merge-excel-sheets-into-one',
  'convert-large-csv-to-json',
]);

export const isLandingPageIndexable = (page: LandingPageConfig) =>
page.indexable !== false && INDEXABLE_LANDING_PAGES.has(page.slug);
