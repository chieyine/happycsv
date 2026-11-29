import type { ToolSeoProfile } from './seo-profiles/types';

export const LANDING_CONTENT_PLATFORMS: Record<string, ToolSeoProfile> = {
  'convert-shopify-csv-to-excel': {
    seoTitle: 'Convert Shopify CSV to Excel (.xlsx) - Keep Barcodes Intact | HappyCSV',
    h1Title: 'Convert Shopify Product & Order CSV to Excel',
    metaDescription:
      'Turn Shopify product, customer, and order CSV exports into clean Excel (.xlsx) workbooks right inside your browser without breaking SKUs or barcodes.',
    bestFor:
      'Merchants auditing Shopify catalogues, variant prices, and UPC barcodes in Excel before running seasonal updates.',
    workflowContext:
      'Double-clicking a raw Shopify CSV export in Excel turns 13-digit EAN/UPC barcodes into scientific notation like 8.90E+12 and chops leading zeros off supplier SKUs. Converting to .xlsx here locks identifiers as text while keeping price and stock tables easy to edit.',
    howToHeading: 'How to convert a Shopify CSV export to Excel',
    howToSteps: [
      'Export your Products, Orders, or Customers CSV from Shopify Admin and drop it above.',
      'Leave UTF-8 selected (Shopify’s default export encoding) and set a sheet name such as Shopify_Catalogue.',
      'Click Process privately and open the downloaded .xlsx workbook directly in Excel.',
    ],
    whyPoints: [
      'Protects long numeric barcodes, GTINs, and zero-prefixed supplier SKUs from Excel scientific rounding.',
      'Handles large multi-variant product catalogues up to 100 MB per CSV right inside your browser.',
      'Formats column widths cleanly so Shopify HTML descriptions and Handle slugs read easily.',
      'Never sends store pricing, supplier margins, or buyer addresses to any external server.',
    ],
    checklistTitle: 'Before opening Shopify data in Excel',
    checklistItems: [
      'Confirm Variant SKU and Variant Barcode columns keep their exact leading zeros inside Preview.',
      'Use Excel to edit only price or inventory cells, then export back to CSV with Excel to CSV before re-importing.',
      'Check Handle spellings so Shopify matches updates onto existing products rather than creating duplicate items.',
      'Back up the untouched Shopify export CSV before changing bulk variant prices.',
    ],
    commonPitfalls: [
      {
        issue: 'Barcodes turn into 1.23E+12 in Excel',
        fix: 'Converting through CSV to Excel writes long digit strings as text so Shopify GTIN/UPC numbers never round off.',
      },
      {
        issue: 'Variant image rows look empty for title and description',
        fix: 'Shopify uses one handle across extra image rows; sort carefully in Excel only when all columns move together.',
      },
    ],
    faqs: [
      {
        question: 'Will Shopify product handles and variant SKUs stay intact when I convert to .xlsx?',
        answer:
          'Yes. HappyCSV writes values as text cells inside the .xlsx sheet so leading zeros in SKUs and long numeric barcodes never convert to scientific notation.',
      },
      {
        question: 'Can I turn my edited Excel workbook back into a Shopify import CSV?',
        answer:
          'Yes. Once finished editing in Excel, open our Excel to CSV tool to save a clean UTF-8 CSV ready for Shopify Admin.',
      },
      {
        question: 'What is the largest Shopify export this handles locally?',
        answer:
          'Single Shopify CSV files up to 100 MB (250,000 rows) convert cleanly inside your browser Web Worker.',
      },
    ],
  },
  'prepare-csv-for-shopify-import': {
    seoTitle: 'Prepare & Repair CSV for Shopify Import Online | HappyCSV',
    h1Title: 'Prepare & Repair CSV for Shopify Import',
    metaDescription:
      'Tidy broken row lengths and ragged columns in Shopify product CSV files right inside your browser so Admin bulk imports stop failing mid-upload.',
    bestFor:
      'Fixing supplier sheets or scraped product tables that trigger Shopify "Illegal quoting" or column mismatch rejections.',
    workflowContext:
      'Shopify rejects entire product uploads when even a handful of rows carry unescaped commas or extra trailing columns. Repair Broken CSV normalises ragged row shapes locally while keeping extra unaligned fields visible instead of dropping stock info.',
    howToHeading: 'How to prepare a product CSV for Shopify import',
    howToSteps: [
      'Drop your supplier or edited product CSV into the workspace above.',
      'Inspect the Quality tab to see whether broken rows or encoding errors appear.',
      'Click Process privately to normalise uneven column counts across rows.',
    ],
    whyPoints: [
      'Aligns every row to the Shopify header count while keeping extra overflow values safe.',
      'Flags badly broken unclosed quotes clearly so you know exact lines to inspect.',
      'Works fast inside your browser before you hit Shopify’s 15 MB import uploader.',
    ],
    checklistTitle: 'Shopify CSV import readiness checks',
    checklistItems: [
      'Verify every product row starts with a clean lowercase URL slug under Handle.',
      'Ensure exported CSV size stays under Shopify’s 15 MB Admin import cap (split larger catalogues first).',
      'Make sure image URLs use direct https:// links with zero stray trailing spaces.',
      'Double-check UTF-8 encoding via Fix Encoding if vendor names contain accents.',
    ],
    commonPitfalls: [
      {
        issue: 'Broken HTML inside Body (HTML) splits one product into five broken lines',
        fix: 'Inspect quote warnings on the Quality tab before re-exporting so stray unescaped quotes get fixed first.',
      },
      {
        issue: 'Shopify complains about invalid UTF-8 bytes after editing in Windows Excel',
        fix: 'Run the file through Fix Encoding (Windows-1252 -> UTF-8) before uploading to Shopify.',
      },
    ],
    faqs: [
      {
        question: 'What size limit does Shopify Admin put on CSV imports?',
        answer:
          'Shopify Admin caps direct product CSV uploads around 15 MB per file. If yours is bigger after repair, use Split Large File to divide it cleanly.',
      },
      {
        question: 'Does Repair CSV remove malformed columns silently?',
        answer:
          'No. Extra unaligned fields stay preserved in overflow columns so no SKU or price note disappears behind your back.',
      },
    ],
  },
  'convert-woocommerce-csv-to-excel': {
    seoTitle: 'Convert WooCommerce Product CSV to Excel (.xlsx) | HappyCSV',
    h1Title: 'Convert WooCommerce CSV to Excel',
    metaDescription:
      'Convert WooCommerce product and order CSV exports to readable Excel (.xlsx) workbooks inside your browser while keeping SKUs, prices, and HTML intact.',
    bestFor:
      'Store managers reviewing WordPress/WooCommerce exports and updating catalogue pricing in Excel without scrambling SKU numbers.',
    workflowContext:
      'WooCommerce exports combine HTML product descriptions, comma-separated categories, and custom meta: columns into wide CSV tables that Windows Excel often splits incorrectly on import. Converting directly to .xlsx preserves clean column boundaries.',
    howToHeading: 'How to convert a WooCommerce export CSV to Excel',
    howToSteps: [
      'Export Products or Orders from WooCommerce -> Products -> Export and drop the CSV above.',
      'Keep UTF-8 selected (or choose Windows-1252 for older regional exports) and leave auto-fit columns ticked.',
      'Click Process privately to save your .xlsx catalogue workbook.',
    ],
    whyPoints: [
      'Keeps multi-category comma lists (for example `Shoes > Sneakers, Sale`) inside one clean cell.',
      'Preserves zero-padded SKUs and WordPress IDs as text values.',
      'Keeps proprietary store sales numbers off third-party cloud converters.',
    ],
    checklistTitle: 'WooCommerce Excel review checklist',
    checklistItems: [
      'Confirm ID and SKU columns remain exact strings before making bulk changes.',
      'Leave `Attribute N` and `Meta:` headers untouched if you plan to re-import into WooCommerce.',
      'Verify multi-line Short Description cells stayed inside a single cell in Preview.',
    ],
    commonPitfalls: [
      {
        issue: 'European Windows Excel breaks WooCommerce comma fields',
        fix: 'Opening a clean .xlsx generated here avoids semicolon locale parsing mismatches on Windows.',
      },
      {
        issue: 'Unicode currency or product names show as Ã©',
        fix: 'Set source encoding to UTF-8 (default) or test Windows-1252 in options before converting.',
      },
    ],
    faqs: [
      {
        question: 'Will commas inside WooCommerce Categories break columns in the .xlsx output?',
        answer:
          'No. HappyCSV parses quoted WooCommerce CSV cells properly so category strings stay together in their column.',
      },
      {
        question: 'How do I import my edited workbook back into WordPress/WooCommerce?',
        answer:
          'Save or convert the edited .xlsx back with Excel to CSV using UTF-8, then run the WooCommerce Product Importer.',
      },
    ],
  },
  'clean-woocommerce-import-csv': {
    seoTitle: 'Clean WooCommerce Import CSV - Trim Spaces & Tidy SKUs | HappyCSV',
    h1Title: 'Clean WooCommerce Import CSV',
    metaDescription:
      'Strip invisible leading and trailing spaces from SKUs, categories, and product titles in your WooCommerce CSV right inside your browser.',
    bestFor:
      'Preventing duplicate products or failed SKU updates caused by stray whitespace in supplier WooCommerce spreadsheets.',
    workflowContext:
      'WooCommerce treats `"SKU-101 "` with a trailing space as a brand-new product instead of updating `"SKU-101"`. Running Trim Whitespace cleans every cell across single files or 50-file vendor batches before WordPress touches them.',
    howToHeading: 'How to clean whitespace from a WooCommerce CSV',
    howToSteps: [
      'Upload your WooCommerce import CSV (or up to 50 supplier CSVs together).',
      'Inspect the Preview grid to confirm headers and SKU formatting.',
      'Click Process privately to strip accidental leading and trailing spaces from every cell.',
    ],
    whyPoints: [
      'Fixes hidden trailing spaces in SKUs, emails, and image URLs that make WordPress reject or duplicate items.',
      'Runs cleanly in batch mode for multi-vendor imports.',
      'Chains right into Remove Duplicates or Column Manager afterwards.',
    ],
    checklistTitle: 'Before importing into WooCommerce',
    checklistItems: [
      'Trim SKU and Parent SKU fields so variable products link cleanly to parents.',
      'Check Type column spelling (`simple`, `variable`, `variation`) has zero padding.',
      'Confirm Image URLs have no leading space before `https://`.',
    ],
    commonPitfalls: [
      {
        issue: 'WooCommerce creates duplicate products instead of updating existing stock',
        fix: 'Trailing spaces inside SKU or ID prevent matching—trim whitespace first and verify SKUs with Remove Duplicates.',
      },
      {
        issue: 'Attribute values split into separate tags like "Red" and " Red"',
        fix: 'Trim whitespace across attribute columns before uploading to keep filters tidy.',
      },
    ],
    faqs: [
      {
        question: 'Will Trim Whitespace strip spaces between two words in a product title?',
        answer:
          'No. Single internal spaces between words (`Running Shoes`) remain intact—only stray spaces at the start and end of cells are cleared out.',
      },
      {
        question: 'What should I check after trimming whitespace for WooCommerce?',
        answer:
          'If suppliers also send empty divider lines between categories, chain the output straight into Remove Empty Rows.',
      },
    ],
  },
  'convert-magento-csv-to-excel': {
    seoTitle: 'Convert Magento / Adobe Commerce CSV to Excel | HappyCSV',
    h1Title: 'Convert Magento CSV to Excel',
    metaDescription:
      'Convert heavy Magento / Adobe Commerce product, attribute, and customer CSV exports into clean Excel (.xlsx) workbooks inside your browser.',
    bestFor:
      'Catalog managers auditing Magento 2 `additional_attributes` and multi-store SKU exports in Excel without locking up spreadsheets.',
    workflowContext:
      'Magento 2 exports pack dozens of EAV columns and piped `additional_attributes` pairs into wide CSVs that quickly trip Excel formatting rules. Converting cleanly to .xlsx locks SKUs and attribute strings while formatting readable column widths.',
    howToHeading: 'How to convert a Magento export CSV to Excel',
    howToSteps: [
      'Drop your Magento CSV export (up to 100 MB) into the converter.',
      'Choose UTF-8 encoding and customise the worksheet name if needed.',
      'Click Process privately to export an .xlsx workbook locally.',
    ],
    whyPoints: [
      'Preserves numeric Magento SKUs, category paths, and `store_view_code` values as exact text.',
      'Handles big multi-store product exports inside a browser Web Worker.',
      'Keeps supplier costs and wholesale tiers offline.',
    ],
    checklistTitle: 'Magento catalogue review checklist',
    checklistItems: [
      'Confirm `sku` and `attribute_set_code` columns stayed exact text strings.',
      'Use Split Large File beforehand if your full Magento catalog exceeds 250,000 rows.',
      'Check UTF-8 accents across localised store-view descriptions.',
    ],
    commonPitfalls: [
      {
        issue: 'Magento numeric SKUs like 004512 turn into 4512 in Excel',
        fix: 'Converting via HappyCSV stores SKU cells as text in the `.xlsx` sheet so zeros never disappear.',
      },
      {
        issue: 'Wide `additional_attributes` strings get cut off visually',
        fix: 'Keep Auto-fit column widths enabled so headers and short fields size cleanly right away.',
      },
    ],
    faqs: [
      {
        question: 'Does Magento CSV to Excel handle large multi-store catalogues?',
        answer:
          'Yes, single CSVs up to 100 MB and 250,000 rows are supported locally in your browser.',
      },
      {
        question: 'Can I re-export back to CSV for Magento 2 System -> Import?',
        answer:
          'Yes. Run the edited workbook through Excel to CSV afterwards and select UTF-8 without breaking your headers.',
      },
    ],
  },
  'format-amazon-inventory-file': {
    seoTitle: 'Convert Amazon Seller Flat File & Inventory Report to Excel | HappyCSV',
    h1Title: 'Format Amazon Inventory Flat File to Excel',
    metaDescription:
      'Convert Amazon Seller Central inventory reports and tab/comma flat files into structured Excel (.xlsx) workbooks inside your browser.',
    bestFor:
      'Amazon FBA and FBM sellers auditing ASINs, merchant SKUs, UPCs, and settlement CSVs without mangling barcodes.',
    workflowContext:
      'Seller Central inventory and settlement files often arrive as raw CSVs where ASINs, 12-digit UPCs, and leading-zero merchant SKUs get rounded or converted by Excel. Converting cleanly to .xlsx locks identifiers as text so reports stay accurate.',
    howToHeading: 'How to convert an Amazon inventory file to Excel',
    howToSteps: [
      'If your Amazon download is tab-delimited (`.txt`/`.tsv`), convert tabs cleanly via TSV to CSV first, or drop comma `.csv` exports directly here.',
      'Pick UTF-8 or Windows-1252 matching your marketplace locale and confirm your sheet name.',
      'Click Process privately to download a ready-to-audit .xlsx workbook.',
    ],
    whyPoints: [
      'Protects ASINs, FNSKUs, and 12–14 digit EAN/UPC barcodes against Excel scientific rounding.',
      'Processes high-volume SKU catalogues up to 100 MB inside your browser.',
      'Keeps proprietary buy-box pricing, COGS, and FBA inventory figures confidential.',
    ],
    checklistTitle: 'Amazon Seller spreadsheet checks',
    checklistItems: [
      'Confirm `seller-sku` and `asin1` / `product-id` columns preserved every digit and leading zero.',
      'If your report uses tabs (`.txt`), run TSV to CSV first before converting to `.xlsx`.',
      'Check regional decimal formatting carefully before uploading feed changes back to Seller Central.',
    ],
    commonPitfalls: [
      {
        issue: 'Amazon `.txt` inventory report drops into one column',
        fix: 'Seller Central often ships tab-delimited `.txt` exports—run TSV to CSV first, then convert that CSV to `.xlsx`.',
      },
      {
        issue: 'UPC / EAN digits show as 7.89E+11',
        fix: 'Converting through HappyCSV writes numeric codes as text strings inside `.xlsx`.',
      },
    ],
    faqs: [
      {
        question: 'My Amazon Seller Central download ends in .txt (tab-delimited). What should I do?',
        answer:
          'Open TSV to CSV first (it accepts `.txt` and `.tsv`), convert it to standard `.csv`, and click CSV to Excel straight from the completion screen.',
      },
      {
        question: 'Will my FNSKUs and UPCs keep all digits inside Excel?',
        answer:
          'Yes. HappyCSV writes CSV values as text cells inside `.xlsx` so zero digits or scientific notation corruption happens.',
      },
    ],
  },
  'convert-etsy-csv-to-excel': {
    seoTitle: 'Convert Etsy Orders & Listings CSV to Excel (.xlsx) | HappyCSV',
    h1Title: 'Convert Etsy CSV to Excel',
    metaDescription:
      'Turn Etsy Shop Manager order, listing, and monthly statement CSV downloads into clear Excel (.xlsx) spreadsheets locally inside your browser.',
    bestFor:
      'Etsy sellers preparing bookkeeping folders, VAT/sales tax summaries, or seasonal order trackers in Excel.',
    workflowContext:
      'Etsy CSV exports pack multi-word variations, gift notes, buyer postal codes, and currency totals into plain UTF-8 files that strip postal code leading zeros when double-clicked on Windows. Converting to .xlsx keeps ZIP codes and dates clean.',
    howToHeading: 'How to convert an Etsy CSV download to Excel',
    howToSteps: [
      'Download your Etsy Sold Orders, Items, or Monthly Statement CSV from Shop Manager.',
      'Drop the CSV (or up to 12 monthly CSVs together in batch mode) above.',
      'Click Process privately to download clean .xlsx sheets with auto-sized columns.',
    ],
    whyPoints: [
      'Keeps zero-padded US ZIP codes (`02138`) and UK/international postcodes intact.',
      'Batch mode converts a full year of monthly Etsy statement CSVs into `.xlsx` files inside one ZIP.',
      'Never exposes customer shipping names or shop turnover outside your computer.',
    ],
    checklistTitle: 'Etsy bookkeeping checklist',
    checklistItems: [
      'Confirm `Ship Zipcode` and `Order ID` columns kept every leading zero intact.',
      'Check `Currency` column before merging multi-currency shop exports.',
      'To combine 12 monthly Etsy CSVs into one annual master table first, run Merge CSV Files.',
    ],
    commonPitfalls: [
      {
        issue: 'East Coast ZIP codes like 07030 turn into 7030 in Excel',
        fix: 'Converting via CSV to Excel keeps postal codes stored as exact strings.',
      },
      {
        issue: 'Twelve monthly statement files need consolidating before tax filing',
        fix: 'Chain them through Merge CSV Files first, then convert the combined master CSV into `.xlsx`.',
      },
    ],
    faqs: [
      {
        question: 'Can I convert 12 monthly Etsy CSV statements to Excel together?',
        answer:
          'Yes. Upload up to 50 monthly CSV files together in batch mode to get a ZIP containing one `.xlsx` workbook per month—or merge them into one master CSV first.',
      },
      {
        question: 'Will buyer gift messages with commas break into extra columns?',
        answer:
          'No. Quoted Etsy fields stay together inside their single Excel cell cleanly.',
      },
    ],
  },
  'convert-salesforce-export-to-excel': {
    seoTitle: 'Convert Salesforce Report CSV to Excel (.xlsx) | HappyCSV',
    h1Title: 'Convert Salesforce Export to Excel',
    metaDescription:
      'Convert Salesforce Report and Data Loader CSV exports to clean Excel (.xlsx) workbooks inside your browser—keeps 18-character Record IDs safe.',
    bestFor:
      'Sales Ops and RevOps teams reviewing Salesforce opportunity reports in Excel with zero cloud data leakage.',
    workflowContext:
      'Salesforce CSVs include case-sensitive 15/18-character Record IDs, accented international account names, and ISO/regional dates that external web converters should never touch. HappyCSV converts them to `.xlsx` right inside browser memory.',
    howToHeading: 'How to convert a Salesforce export CSV to Excel',
    howToSteps: [
      'Export your Salesforce Report or Data Loader CSV (pick UTF-8 or ISO-8859-1 matching your Salesforce user settings).',
      'Drop the CSV above and pick the matching source encoding in options if needed.',
      'Click Process privately to save your .xlsx workbook locally.',
    ],
    whyPoints: [
      'Supports Salesforce’s common ISO-8859-1 / Windows-1252 as well as UTF-8 exports cleanly.',
      'Preserves case-sensitive Salesforce IDs and phone numbers with zero data uploaded off corporate laptops.',
      'Supports up to 100 MB exports and 250,000 rows per file.',
    ],
    checklistTitle: 'Before sharing Salesforce exports externally',
    checklistItems: [
      'Verify non-ASCII account names decoded cleanly (switch encoding to ISO-8859-1 if Salesforce exported Latin-1).',
      'Check Record IDs remain intact before mapping lookups.',
      'Drop sensitive phone/email columns first with Column Manager or Anonymize Data when sharing outside Sales.',
    ],
    commonPitfalls: [
      {
        issue: 'Salesforce Report export shows broken accents like MÃ¼ller',
        fix: 'Salesforce UI CSV exports often default to ISO-8859-1 on older orgs; choose ISO-8859-1 / Windows-1252 in Source Encoding before converting.',
      },
      {
        issue: 'Company security policy forbids uploading CRM CSVs to public websites',
        fix: 'HappyCSV processes files completely in a client-side Web Worker—you can even use it offline once loaded.',
      },
    ],
    faqs: [
      {
        question: 'Why does Salesforce Data Loader vs. Reports export different encodings?',
        answer:
          'Salesforce Reports can export ISO-8859-1 depending on org locale while Data Loader uses UTF-8 unless configured otherwise. Choose the matching encoding right here before generating your .xlsx file.',
      },
      {
        question: 'Can I filter or drop sensitive CRM columns before creating the Excel file?',
        answer:
          'Yes. Run Column Manager or Anonymize Data first, then chain straight into CSV to Excel.',
      },
    ],
  },
  'prepare-csv-for-salesforce-import': {
    seoTitle: 'Prepare CSV for Salesforce Data Loader (Fix UTF-8 Encoding) | HappyCSV',
    h1Title: 'Prepare CSV for Salesforce Import (UTF-8)',
    metaDescription:
      'Convert legacy ANSI, Windows-1252, or ISO-8859-1 spreadsheets into clean UTF-8 CSVs ready for Salesforce Data Loader inside your browser.',
    bestFor:
      'Fixing INVALID_UTF8_BYTE errors and mangled customer names before running Salesforce Data Import Wizard or Data Loader.',
    workflowContext:
      'Saving a contact list in desktop Windows Excel frequently writes Windows-1252 bytes that cause Salesforce Data Loader to corrupt accented names (like José or Müller) or reject rows completely. Fix Encoding converts raw bytes cleanly into UTF-8.',
    howToHeading: 'How to prepare a clean UTF-8 CSV for Salesforce',
    howToSteps: [
      'Drop your spreadsheet CSV saved from Excel or regional CRM software.',
      'Select the source encoding (usually Windows-1252 for Windows Excel CSVs) in Configuration.',
      'Click Process privately to download a clean UTF-8 CSV ready for Data Loader.',
    ],
    whyPoints: [
      'Re-decodes Windows-1252, ISO-8859-1, GB18030, and Shift-JIS cleanly into standard UTF-8.',
      'Fixes broken currency signs and European/Asian customer names without manual edits.',
      'Keeps corporate prospect and lead data completely inside browser memory.',
    ],
    checklistTitle: 'Salesforce Data Loader pre-flight checks',
    checklistItems: [
      'Confirm header names match your target Salesforce Object API field labels.',
      'Run Repair Broken CSV next if any rows carry uneven column counts.',
      'Check dates follow YYYY-MM-DD or explicit ISO format via Standardize Dates.',
    ],
    commonPitfalls: [
      {
        issue: 'Data Loader rejects upload or saves "?" in international names',
        fix: 'Choose Windows-1252 -> UTF-8 right here before loading the CSV into Data Loader with UTF-8 read mode enabled.',
      },
      {
        issue: 'Duplicate Account or Lead rows exist in the import sheet',
        fix: 'Chain the converted UTF-8 CSV into Remove Duplicates on Email or External ID.',
      },
    ],
    faqs: [
      {
        question: 'Which encoding setting fixes CSVs saved from Windows Excel?',
        answer:
          'Pick Windows-1252 as the source encoding when fixing CSVs saved as standard comma CSV from Windows Excel.',
      },
      {
        question: 'Can I batch-fix multiple lead sheets before a Salesforce migration?',
        answer:
          'Run individual regional files cleanly through Fix Encoding—and merge matching sheets with Merge CSV Files if combining into one Data Loader batch.',
      },
    ],
  },
  'clean-hubspot-import-csv': {
    seoTitle: 'Clean HubSpot Contact CSV - Remove Duplicates & Tidy Lists | HappyCSV',
    h1Title: 'Clean & Deduplicate HubSpot Import CSV',
    metaDescription:
      'Remove duplicate contacts by email or full row from HubSpot import spreadsheets inside your browser before running CRM imports.',
    bestFor:
      'Marketing Ops and Growth teams deduping event lead sheets and old spreadsheets before importing into HubSpot Contacts.',
    workflowContext:
      'While HubSpot deduplicates contacts automatically when Email is present, dirty duplicates with inconsistent records waste row quotas and muddle ownership rules. Cleaning duplicates beforehand lets you inspect exact records first.',
    howToHeading: 'How to clean and deduplicate a HubSpot import CSV',
    howToSteps: [
      'Drop your contact CSV (or up to 50 lead sheets together in batch mode).',
      'Pick `Email` as the deduplication key column (or leave blank to dedupe full identical rows).',
      'Click Process privately to save a clean, unique contact list.',
    ],
    whyPoints: [
      'Keeps the first occurrence per Email cleanly and drops later duplicates.',
      'Fast local processing across up to 250,000 rows with zero contact uploads.',
      'Natural chain straight into Trim Whitespace and Case Converter for polished names.',
    ],
    checklistTitle: 'HubSpot contact import checklist',
    checklistItems: [
      'Lowercase Email addresses via Case Converter + Trim Whitespace first so `Ada@Acme.com` and `ada@acme.com ` match cleanly.',
      'Check that First Name and Last Name live in separate columns (use Smart Column Splitter if combined).',
      'Confirm phone numbers and postal codes did not lose leading zeros.',
    ],
    commonPitfalls: [
      {
        issue: 'Same person appears twice because one email had a trailing space or uppercase letters',
        fix: 'Trim whitespace and convert emails to lowercase before running Remove Duplicates on the Email column.',
      },
      {
        issue: 'Typos in Company names create duplicate company records',
        fix: 'Run Fuzzy Duplicate Finder afterwards to flag close spellings like "Acme Ltd" vs "Acme Ltd.".',
      },
    ],
    faqs: [
      {
        question: 'Should I clean whitespace before deduplicating on Email for HubSpot?',
        answer:
          'Yes. Trailing spaces keep two identical emails from matching—run Trim Whitespace first if emails came from manual forms.',
      },
      {
        question: 'Does this overwrite duplicate emails silently across different people?',
        answer:
          'When you pick Email as key, the first row with each unique email stays in place and subsequent rows with the exact same email are dropped.',
      },
    ],
  },
  'split-hubspot-export': {
    seoTitle: 'Split Large HubSpot Export CSV Online - Smaller Import Chunks | HappyCSV',
    h1Title: 'Split Large HubSpot Export CSV',
    metaDescription:
      'Divide oversized HubSpot contact, company, or deal CSV exports into smaller row chunks right inside your browser—keeps column headers on every part.',
    bestFor:
      'Splitting giant HubSpot exports cleanly so teammates can review them in Excel or upload parts into other tools with strict row caps.',
    workflowContext:
      'Full CRM database exports easily cross spreadsheet comfortable limits or third-party upload caps (like Mailchimp, Zapier, or Excel review copies). Splitting by row count chops a single huge export into uniform files packed inside one ZIP.',
    howToHeading: 'How to split a large HubSpot CSV export',
    howToSteps: [
      'Drop your large HubSpot export CSV (up to 100 MB / 250,000 rows) above.',
      'Choose how many rows to put in each chunk (for example 10,000 or 50,000 rows).',
      'Click Process privately to download all split files in one ZIP archive.',
    ],
    whyPoints: [
      'Repeats the HubSpot column header row automatically at line 1 of every split file.',
      'Runs smoothly inside a Web Worker without freezing your browser.',
      'Keeps private CRM contacts off external splitting services.',
    ],
    checklistTitle: 'Checklist when splitting HubSpot lists',
    checklistItems: [
      'Sort rows by Create Date or Owner first in Sort CSV if you want ordered batches.',
      'Verify chunk sizes sit well below your downstream importer’s row/MB cap.',
      'Or use Split by Column if you want one CSV per HubSpot Contact Owner or Country instead.',
    ],
    commonPitfalls: [
      {
        issue: 'Downstream CRM tool rejects 80 MB combined upload',
        fix: 'Split into 25,000-row chunks cleanly here with headers repeated on each chunk.',
      },
      {
        issue: 'Want regional lists grouped by Sales Rep rather than fixed row counts',
        fix: 'Switch to Split by Column and pick `Contact owner` or `Country`.',
      },
    ],
    faqs: [
      {
        question: 'Does every chunk keep my HubSpot column headers?',
        answer:
          'Yes. Line 1 of every CSV inside the ZIP carries the exact header row from your original export.',
      },
      {
        question: 'Can I split by Contact Owner instead of fixed row count?',
        answer:
          'Yes—use Split CSV by Column Value and select the Owner or Lifecycle Stage column.',
      },
    ],
  },
  'format-zoho-crm-import': {
    seoTitle: 'Format CSV Dates for Zoho CRM Import (ISO YYYY-MM-DD) | HappyCSV',
    h1Title: 'Format CSV Dates for Zoho CRM Import',
    metaDescription:
      'Normalise unambiguous ISO dates and timestamps inside your Zoho CRM import CSV into tidy YYYY-MM-DD dates right inside your browser.',
    bestFor:
      'Standardising API timestamps before mapping Closing Date, Created Time, or Lead Date fields into Zoho CRM.',
    workflowContext:
      'Mixes of `2026-11-29T14:22:00Z` timestamps and plain `2026-11-29` strings cause date-format warnings during Zoho CRM CSV migrations. Standardize Dates normalises unambiguous ISO timestamps cleanly while refusing to guess ambiguous slash dates.',
    howToHeading: 'How to standardise dates for Zoho CRM import',
    howToSteps: [
      'Upload your Zoho CRM CSV spreadsheet (or up to 50 CSVs in batch mode).',
      'Review which date columns carry unambiguous ISO dates or timezone-aware timestamps.',
      'Click Process privately to normalise them cleanly into uniform YYYY-MM-DD dates.',
    ],
    whyPoints: [
      'Strips trailing timestamps safely off explicit ISO timestamps.',
      'Refuses to guess ambiguous `DD/MM/YYYY` vs `MM/DD/YYYY` strings so May 6 never flips to June 5 silently.',
      'Pairs with Fix Encoding before running Zoho’s import wizard.',
    ],
    checklistTitle: 'Zoho CRM CSV preparation checks',
    checklistItems: [
      'Choose `YYYY-MM-DD` inside Zoho’s Import Wizard date-format dropdown to match normalised output.',
      'Verify any old ambiguous `01/02/2026` dates manually if source exports mixed US/UK notation.',
      'Check mandatory Last Name / Company fields are populated via Missing Value Report.',
    ],
    commonPitfalls: [
      {
        issue: 'ISO timestamps with Z offsets fail simple Zoho YYYY-MM-DD date parsers',
        fix: 'Standardize Dates cleans explicit ISO timestamps down to uniform YYYY-MM-DD strings.',
      },
      {
        issue: 'Numeric Unix timestamps came from Stripe or Postgres instead of ISO strings',
        fix: 'Convert numeric epoch numbers in Unix Timestamp Converter first, then normalise dates here.',
      },
    ],
    faqs: [
      {
        question: 'What happens if my CSV contains ambiguous dates like 04/05/2026?',
        answer:
          'HappyCSV leaves ambiguous slash dates untouched rather than guessing US vs UK order silently.',
      },
      {
        question: 'Can I batch-normalise dates across several Zoho module CSVs?',
        answer:
          'Yes. Batch mode processes up to 50 CSVs into one ZIP.',
      },
    ],
  },
  'convert-pipedrive-export-to-excel': {
    seoTitle: 'Convert Pipedrive Deals & Contacts CSV to Excel (.xlsx) | HappyCSV',
    h1Title: 'Convert Pipedrive Export to Excel',
    metaDescription:
      'Turn Pipedrive Deal, Organisation, and Person CSV exports into tidy Excel (.xlsx) workbooks locally inside your browser with auto-fitted columns.',
    bestFor:
      'Sales managers preparing weekly pipeline reviews and commission reconciliations from Pipedrive CSV exports.',
    workflowContext:
      'Pipedrive CSV exports contain clean UTF-8 pipeline data, phone numbers, and multi-currency deal fields that Windows Excel often scrambles on double-click. Converting directly to `.xlsx` keeps phone numbers intact and columns properly sized.',
    howToHeading: 'How to convert a Pipedrive CSV export to Excel',
    howToSteps: [
      'Export Deals, People, or Organisations as CSV from Pipedrive and drop it above.',
      'Set a custom sheet name (e.g. Q4_Pipeline) and keep auto-fit columns enabled.',
      'Click Process privately to download your .xlsx workbook.',
    ],
    whyPoints: [
      'Preserves phone digits and organisation IDs safely as text in `.xlsx`.',
      'Keeps custom multi-word notes cleanly wrapped inside cells.',
      'Zero deal values or client contacts leave your laptop.',
    ],
    checklistTitle: 'Pipedrive pipeline export tips',
    checklistItems: [
      'Check `Deal - Value` and `Currency` columns carefully when deals span multiple currencies.',
      'Use Column Manager beforehand if you only want 6 pipeline fields in the executive sheet.',
      'Name your worksheet cleanly inside the 31-character Excel sheet limit.',
    ],
    commonPitfalls: [
      {
        issue: 'International phone numbers lose leading + or 0 when opened directly in Excel',
        fix: 'Converting through CSV to Excel keeps phone values stored as text inside `.xlsx`.',
      },
      {
        issue: 'Deal export has 50 internal custom columns your team does not need',
        fix: 'Filter headers in Column Manager first, then click CSV to Excel right from the completion screen.',
      },
    ],
    faqs: [
      {
        question: 'Will Pipedrive export phone numbers keep leading zeros in the .xlsx workbook?',
        answer:
          'Yes. HappyCSV writes CSV cells as text inside Excel so leading zeros remain intact.',
      },
      {
        question: 'Can I merge Deals and People exports first?',
        answer:
          'Use Join Two CSV Files on Organisation or Person ID if you want side-by-side enrichment before converting to `.xlsx`.',
      },
    ],
  },
  'convert-bank-statement-csv-to-excel': {
    seoTitle: 'Convert Bank Statement CSV to Excel (.xlsx) Privately | HappyCSV',
    h1Title: 'Convert Bank Statement CSV to Excel',
    metaDescription:
      'Convert sensitive bank statement CSV downloads into clean Excel (.xlsx) workbooks 100% locally in your browser—zero bank transactions ever uploaded.',
    bestFor:
      'Accountants, founders, and finance teams turning downloaded bank CSV statements into audit-ready Excel workbooks without uploading statements online.',
    workflowContext:
      'Uploading bank statements, reference codes, and account balances to random web converters is a major security risk. HappyCSV runs completely inside your browser so your bank statement CSV turns into a tidy `.xlsx` workbook with zero network transfers.',
    howToHeading: 'How to convert a bank statement CSV to Excel privately',
    howToSteps: [
      'Download your monthly statement as CSV from online banking and drop it into the workspace (or load multiple months in batch mode).',
      'Confirm encoding (UTF-8 or Windows-1252 if payee names look strange) and name your sheet cleanly.',
      'Click Process privately to save your .xlsx statement workbook.',
    ],
    whyPoints: [
      'Zero upload guarantee: inspect network traffic or turn off Wi-Fi—nothing ever leaves your browser.',
      'Keeps bank sort codes, reference numbers, and IBAN/account strings from losing leading zeros.',
      'Can merge 12 monthly bank CSVs first via Merge CSV Files for annual accounts.',
    ],
    checklistTitle: 'Bank reconciliation checklist',
    checklistItems: [
      'Confirm bank reference IDs and check numbers keep all leading zeros.',
      'Check if Debit and Credit sit in separate columns or signed single-column amounts.',
      'When combining multiple monthly bank CSVs first, use Reverse Row Order if your bank exports newest-first.',
    ],
    commonPitfalls: [
      {
        issue: 'Uploading bank CSVs to online converters violates company finance policy',
        fix: 'HappyCSV processes files completely offline inside your browser Web Worker.',
      },
      {
        issue: 'Reference numbers lose leading zeros or turn into scientific notation',
        fix: 'Converting via CSV to Excel keeps identifiers stored cleanly as text cells.',
      },
    ],
    faqs: [
      {
        question: 'Is it truly safe to convert confidential bank statements here?',
        answer:
          'Yes. All parsing and `.xlsx` creation run inside your own browser tab—zero files or transaction rows are transmitted to any server.',
      },
      {
        question: 'How do I combine 12 monthly bank CSVs into one Excel workbook?',
        answer:
          'Run Merge CSV Files first with all 12 CSVs, then click CSV to Excel on the result screen.',
      },
    ],
  },
  'convert-csv-to-qbo-format': {
    seoTitle: 'Prepare Bank CSV Dates for QuickBooks (QBO / QBO Online) | HappyCSV',
    h1Title: 'Format Bank CSV Dates for QuickBooks',
    metaDescription:
      'Normalise unambiguous ISO dates in your bank or expense CSV to clean YYYY-MM-DD before QuickBooks Online upload—100% inside your browser.',
    bestFor:
      'Bookkeepers cleaning mixed ISO timestamps out of payment exports (Stripe, Paystack, Wise, Mercury) prior to QuickBooks upload.',
    workflowContext:
      'Modern payment processors export UTC timestamps like `2026-11-29T08:15:00Z` that confuse QuickBooks Online’s CSV transaction mapper. Normalising explicit timestamps down to clean `YYYY-MM-DD` gets statements ready without exposing company cashflow.',
    howToHeading: 'How to prepare CSV dates for QuickBooks Online',
    howToSteps: [
      'Drop your bank or payout CSV into the workspace.',
      'Run Process privately to standardise unambiguous ISO dates and timestamps into clean YYYY-MM-DD.',
      'Chain straight into Column Manager afterwards if QuickBooks expects only Date, Description, and Amount columns.',
    ],
    whyPoints: [
      'Converts ISO timestamps reliably into clean `YYYY-MM-DD` dates accepted smoothly by QuickBooks.',
      'Never swaps ambiguous `DD/MM` vs `MM/DD` slash strings behind your back.',
      'Keeps financial transaction histories strictly inside browser memory.',
    ],
    checklistTitle: 'QuickBooks Online CSV upload checklist',
    checklistItems: [
      'Select `yyyy-mm-dd` inside QuickBooks Online’s 3-column or 4-column CSV mapper.',
      'Ensure Description rows do not contain blank spacer rows (clean via Remove Empty Rows).',
      'Check Credit vs Debit sign convention matches QuickBooks rules before confirming.',
    ],
    commonPitfalls: [
      {
        issue: 'QuickBooks rejects payout CSVs carrying full ISO timestamps',
        fix: 'Run Standardize Dates here to strip explicit `T00:00:00Z` timestamps into plain `YYYY-MM-DD` dates.',
      },
      {
        issue: 'Payment processor CSV has 25 extra columns QuickBooks does not map',
        fix: 'Chain the cleaned file straight into Column Manager to keep only Date, Description, and Amount.',
      },
    ],
    faqs: [
      {
        question: 'Does this generate a binary .qbo WebConnect file or a clean CSV?',
        answer:
          'It prepares a clean, ISO-date-normalised CSV ready for QuickBooks Online’s direct CSV bank transaction importer.',
      },
      {
        question: 'What if my amounts are still stored in Unix epoch seconds?',
        answer:
          'Run Unix Timestamp Converter first to turn epoch numbers into ISO timestamps, then standardise here.',
      },
    ],
  },
  'prepare-xero-bank-feed-csv': {
    seoTitle: 'Prepare Bank CSV Columns for Xero Import Online | HappyCSV',
    h1Title: 'Prepare Bank Statement CSV for Xero',
    metaDescription:
      'Pick required Xero bank feed columns (`Date`, `Amount`, `Payee`, `Description`, `Reference`) and reorder headers cleanly in your browser.',
    bestFor:
      'Bookkeepers trimming bloated payment processor CSVs into lean Xero-ready statement files without leaking banking data.',
    workflowContext:
      'Payment platforms like Stripe, Wise, and PayPal pack dozens of metadata columns into exports when Xero’s manual bank statement importer prefers a clean subset (`Date`, `Amount`, `Payee`, `Description`, `Reference`). Column Manager drops noisy fields fast.',
    howToHeading: 'How to prepare a bank CSV for Xero import',
    howToSteps: [
      'Upload your payment or bank CSV into the workspace.',
      'Untick unwanted metadata columns and drag Date, Amount, Payee, and Reference into order.',
      'Click Process privately to save your streamlined Xero CSV.',
    ],
    whyPoints: [
      'Reorders and filters columns visually from your real file headers.',
      'Keeps sensitive account balances and customer names strictly in local browser memory.',
      'Pairs straight into Standardize Dates if timestamps need cleaning next.',
    ],
    checklistTitle: 'Xero manual bank feed checks',
    checklistItems: [
      'Confirm `Date` and `Amount` columns contain zero empty summary footer rows.',
      'Use Standardize Dates if `Date` values include `T00:00:00Z` timestamps.',
      'Convert negative/positive signs consistently across payouts and refunds.',
    ],
    commonPitfalls: [
      {
        issue: 'Xero import mapper gets cluttered with 40 processor columns',
        fix: 'Keep only Date, Amount, Payee, Description, and Reference using Column Manager before uploading to Xero.',
      },
      {
        issue: 'Trailing summary rows cause numeric parse errors in Xero',
        fix: 'Remove empty or note rows before importing into Xero.',
      },
    ],
    faqs: [
      {
        question: 'Are banking exports uploaded anywhere when pruning columns?',
        answer:
          'No. Everything runs locally inside your browser tab.',
      },
      {
        question: 'What if I need to combine multiple monthly Xero statements first?',
        answer:
          'Merge them in Merge CSV Files first, then prune columns right here.',
      },
    ],
  },
  'convert-stripe-export-to-excel': {
    seoTitle: 'Convert Stripe Payments & Payouts CSV to Excel (.xlsx) | HappyCSV',
    h1Title: 'Convert Stripe Export CSV to Excel',
    metaDescription:
      'Convert Stripe Balance, Payments, and Payout CSV exports into tidy Excel (.xlsx) workbooks inside your browser—keeps Charge IDs and amounts accurate.',
    bestFor:
      'SaaS founders and finance teams converting Stripe dashboard exports into clean monthly reconciliation spreadsheets.',
    workflowContext:
      'Stripe CSVs store 24-character transaction IDs (`ch_...`, `pi_...`), UTC timestamps, and customer metadata that should never be uploaded to unvetted cloud services. Converting locally to `.xlsx` formats columns neatly for board or accounting review.',
    howToHeading: 'How to convert a Stripe CSV export to Excel',
    howToSteps: [
      'Download Payments, Balance Transactions, or Invoices CSV from the Stripe Dashboard and drop it above.',
      'Leave UTF-8 encoding active and customise your sheet name (for example Stripe_Nov).',
      'Click Process privately to download a ready-to-share .xlsx file.',
    ],
    whyPoints: [
      'Keeps Stripe IDs, customer postal codes, and card last-4 digits as clean text cells.',
      'Handles big multi-thousand-row Stripe exports right inside browser memory.',
      'Can batch-convert multiple Stripe CSVs into a ZIP of `.xlsx` workbooks.',
    ],
    checklistTitle: 'Stripe reconciliation checklist',
    checklistItems: [
      'Check `Amount` vs `Fee` vs `Net` columns and currency columns separately.',
      'Remember Stripe Balance exports may store amounts in decimal currency already, whereas raw API CSVs sometimes store minor units (cents).',
      'Use Unix Timestamp Converter first if your raw Stripe webhook extract has `176...` integer epochs.',
    ],
    commonPitfalls: [
      {
        issue: 'Stripe export includes UNIX numeric timestamps instead of readable dates',
        fix: 'Run Unix Timestamp Converter before converting to `.xlsx` so readable UTC dates appear in Excel.',
      },
      {
        issue: 'Customer emails or tax IDs should not be shared with external agencies',
        fix: 'Filter or mask fields via Column Manager or Anonymize Data before exporting to `.xlsx`.',
      },
    ],
    faqs: [
      {
        question: 'Can I convert several monthly Stripe exports to Excel at once?',
        answer:
          'Yes. Drop up to 50 Stripe CSVs together to generate one `.xlsx` per file inside a ZIP download.',
      },
      {
        question: 'Do card-brand or postal-code digits stay unchanged?',
        answer:
          'Yes. Every cell is written cleanly as text in `.xlsx` so zeros like `02139` never get dropped.',
      },
    ],
  },
  'convert-paypal-csv-to-excel': {
    seoTitle: 'Convert PayPal Activity CSV to Excel (.xlsx) Online | HappyCSV',
    h1Title: 'Convert PayPal CSV to Excel',
    metaDescription:
      'Convert PayPal activity and financial report CSVs into tidy Excel (.xlsx) workbooks inside your browser—keeps Transaction IDs and currencies clean.',
    bestFor:
      'Freelancers, agencies, and online stores turning PayPal Activity CSV downloads into organised expense and income spreadsheets.',
    workflowContext:
      'PayPal CSV exports include 17-character alphanumeric Transaction IDs, multi-currency Gross/Fee/Net columns, and international customer names that often scramble when double-clicked directly on Windows. HappyCSV converts them cleanly to `.xlsx` offline.',
    howToHeading: 'How to convert a PayPal CSV export to Excel',
    howToSteps: [
      'Download your Activity Download (CSV) from PayPal Reports and drop it above.',
      'Pick Windows-1252 or UTF-8 depending on the PayPal region export and set your worksheet name.',
      'Click Process privately to save your .xlsx spreadsheet.',
    ],
    whyPoints: [
      'Protects long PayPal Invoice IDs, Receipt IDs, and phone numbers from Excel rounding.',
      'Auto-sizes column widths cleanly across PayPal’s wide 40-column activity reports.',
      'Never uploads your income or payee details anywhere.',
    ],
    checklistTitle: 'PayPal tax-prep checklist',
    checklistItems: [
      'Filter `Balance Impact` or `Status` (e.g. Completed) using Filter Rows if you want settled rows only.',
      'Trim extra PayPal columns beforehand using Column Manager for cleaner P&L sheets.',
      'Add a UTF-8 BOM or export straight to `.xlsx` so foreign customer names display properly.',
    ],
    commonPitfalls: [
      {
        issue: 'PayPal includes declined/pending rows alongside Completed payments',
        fix: 'Filter down to `Status equals Completed` in Filter Rows first, then export cleanly to `.xlsx`.',
      },
      {
        issue: 'Accented customer names look mangled',
        fix: 'Select Windows-1252 or UTF-8 under Source Encoding before clicking Process privately.',
      },
    ],
    faqs: [
      {
        question: 'Does PayPal Activity CSV convert with Transaction IDs kept exact?',
        answer:
          'Yes. Values stay exact strings inside `.xlsx` so long invoice references or numeric IDs never turn into `1.23E+15`.',
      },
      {
        question: 'Can I remove empty columns from PayPal’s wide export first?',
        answer:
          'Yes—run Remove Empty Columns first and chain straight into CSV to Excel.',
      },
    ],
  },
  'clean-mailchimp-list': {
    seoTitle: 'Clean & Deduplicate Mailchimp Audience CSV Online | HappyCSV',
    h1Title: 'Clean & Deduplicate Mailchimp List CSV',
    metaDescription:
      'Deduplicate subscriber lists by email right inside your browser before importing into Mailchimp—clean duplicates across up to 50 list files.',
    bestFor:
      'Newsletter editors and marketing teams merging multiple signup CSVs into one spotless Mailchimp import.',
    workflowContext:
      'Uploading duplicate rows or stale signup exports wastes time cleaning tags inside Mailchimp later. Deduplicating locally on Email keeps one clean subscriber record per address with zero contact leaks.',
    howToHeading: 'How to clean a Mailchimp subscriber CSV',
    howToSteps: [
      'Drop your subscriber CSV (or up to 50 CSVs in batch mode) into the workspace.',
      'Choose your Email column as the deduplication key.',
      'Click Process privately to download a deduplicated audience CSV.',
    ],
    whyPoints: [
      'Removes repeat subscribers by Email cleanly while preserving your remaining tag/name columns.',
      'Runs 100% inside browser memory so subscriber emails never leave your device.',
      'Pairs straight with Case Converter and Trim Whitespace for clean personalisation merge tags.',
    ],
    checklistTitle: 'Mailchimp Audience import checklist',
    checklistItems: [
      'Run Trim Whitespace and lowercase emails first so `"Sam@acme.com "` merges with `"sam@acme.com"`.',
      'Check `First Name` and `Last Name` use tidy Title Case via Case Converter.',
      'Keep only subscribers who actually opted in and confirm consent columns.',
    ],
    commonPitfalls: [
      {
        issue: 'Capitalised email `Ada@Example.com` does not dedupe against `ada@example.com`',
        fix: 'Normalise Email casing to lowercase in Case Converter first, then run deduplication.',
      },
      {
        issue: 'Signup sources sit across 5 separate event spreadsheets',
        fix: 'Combine them in Merge CSV Files first, then deduplicate on Email here.',
      },
    ],
    faqs: [
      {
        question: 'Which subscriber row stays when duplicate emails exist?',
        answer:
          'The first matching row from top to bottom is preserved and later repeats are removed.',
      },
      {
        question: 'How do I split combined Name fields for Mailchimp *|FNAME|* tags?',
        answer:
          'Chain your clean CSV into Smart Column Splitter to extract Title, First, and Last Name columns automatically.',
      },
    ],
  },
  'format-csv-for-mailchimp-import': {
    seoTitle: 'Fix UTF-8 Encoding on Mailchimp Import CSV Online | HappyCSV',
    h1Title: 'Format CSV for Mailchimp Import (Fix UTF-8)',
    metaDescription:
      'Convert garbled Windows-1252 or Latin-1 contact CSVs into crisp UTF-8 inside your browser so Mailchimp imports international names cleanly.',
    bestFor:
      'Fixing broken subscriber accents (`José`, `Chloé`, `Müller`) before importing Excel-saved spreadsheets into Mailchimp.',
    workflowContext:
      'Saving an audience spreadsheet in desktop Windows Excel frequently writes ANSI bytes rather than UTF-8, causing Mailchimp merge tags like `Hi *|FNAME|*` to greet subscribers with broken question marks or garbled symbols.',
    howToHeading: 'How to fix CSV encoding before Mailchimp upload',
    howToSteps: [
      'Upload the audience CSV exported from Excel or an old CRM.',
      'Select the source encoding (Windows-1252 is the most common culprit from Windows Excel).',
      'Click Process privately to save a clean UTF-8 CSV for Mailchimp.',
    ],
    whyPoints: [
      'Decodes raw Windows-1252, ISO-8859-1, and CJK bytes cleanly into standard UTF-8.',
      'Keeps email lists and personal subscriber notes strictly offline.',
      'Chains right into Remove Duplicates or Trim Whitespace.',
    ],
    checklistTitle: 'Mailchimp UTF-8 readiness checks',
    checklistItems: [
      'Confirm international names look legible inside Preview after fixing encoding.',
      'Verify every row has a valid Email column (use Filter Rows `not empty` if blanks exist).',
      'Remove broken separator lines with Remove Empty Rows.',
    ],
    commonPitfalls: [
      {
        issue: 'Excel-saved CSV turns accented subscriber names into diamonds or "?" inside Mailchimp',
        fix: 'Re-encode from Windows-1252 to clean UTF-8 right here before uploading to Mailchimp.',
      },
      {
        issue: 'CSV has trailing blank lines from manual edits',
        fix: 'Run Remove Empty Rows on the clean UTF-8 file before import.',
      },
    ],
    faqs: [
      {
        question: 'Why does Mailchimp prefer UTF-8 over Windows-1252?',
        answer:
          'UTF-8 displays accents, emoji, and international alphabets accurately across every inbox instead of turning them into broken symbols.',
      },
      {
        question: 'Can I tidy name casing right after fixing encoding?',
        answer:
          'Yes. Use Case Converter from the completion screen to apply Title Case cleanly.',
      },
    ],
  },
  'convert-klaviyo-export-to-excel': {
    seoTitle: 'Convert Klaviyo Profile & Segment CSV to Excel (.xlsx) | HappyCSV',
    h1Title: 'Convert Klaviyo Export CSV to Excel',
    metaDescription:
      'Convert Klaviyo segment, flow, and customer profile CSV exports into neat Excel (.xlsx) workbooks inside your browser—zero subscriber uploads.',
    bestFor:
      'E-commerce retention marketers reviewing Klaviyo campaign segments, LTV columns, and consent lists in Excel.',
    workflowContext:
      'Klaviyo profile exports can hold dozens of custom Shopify/WooCommerce properties, phone numbers, and ZIP codes that break when double-clicked directly in Excel. Converting straight into `.xlsx` locks phone/ZIP formats and auto-fits columns.',
    howToHeading: 'How to convert a Klaviyo CSV export to Excel',
    howToSteps: [
      'Export your Klaviyo List or Segment as CSV and drop it into the workspace.',
      'Keep UTF-8 selected and name your worksheet (for example Klaviyo_VIPs).',
      'Click Process privately to save your .xlsx workbook locally.',
    ],
    whyPoints: [
      'Keeps E.164/local phone numbers, ZIP codes, and Shopify IDs intact as text.',
      'Handles big subscriber exports up to 100 MB in a browser Web Worker.',
      'Privacy-safe: customer emails and revenue metrics stay strictly on your laptop.',
    ],
    checklistTitle: 'Klaviyo export cleanup tips',
    checklistItems: [
      'Use Column Manager first if Klaviyo exported 60 custom JSON properties you do not need in Excel.',
      'Check Consent / Suppression status columns before reusing an exported list in ad audiences.',
      'Use Hash Data (SHA-256) if sending lists to external paid-media partners.',
    ],
    commonPitfalls: [
      {
        issue: 'Klaviyo phone numbers lose + or leading 0 in Excel',
        fix: 'Converting via CSV to Excel keeps phone cells formatted safely as text.',
      },
      {
        issue: 'Segment exports include columns containing raw JSON arrays',
        fix: 'Inspect headers in Preview and prune unused property columns via Column Manager if desired.',
      },
    ],
    faqs: [
      {
        question: 'Can I convert huge Klaviyo segment CSVs cleanly in the browser?',
        answer:
          'Yes. CSVs up to 100 MB and 250,000 rows convert locally inside your Web Worker.',
      },
      {
        question: 'Can I hash emails before sharing a Klaviyo segment with an ad buyer?',
        answer:
          'Yes. Run Hash Data (SHA-256) on the Email column locally first.',
      },
    ],
  },
  'convert-outlook-csv-to-google-contacts': {
    seoTitle: 'Fix Outlook CSV Encoding for Google Contacts Import | HappyCSV',
    h1Title: 'Convert Outlook CSV Encoding for Google Contacts',
    metaDescription:
      'Fix Windows-1252 / ANSI encoding on Microsoft Outlook contact CSV exports inside your browser so Google Contacts imports names and notes cleanly.',
    bestFor:
      'Moving Outlook address books onto Gmail, Google Workspace, Android, or iCloud without garbled names.',
    workflowContext:
      'Classic Microsoft Outlook on Windows often exports contacts CSVs in local Windows-1252/ANSI encoding. Uploading that directly to Google Contacts frequently mangles accents or fails parsing. Converting bytes cleanly to UTF-8 fixes it in seconds.',
    howToHeading: 'How to fix an Outlook CSV for Google Contacts import',
    howToSteps: [
      'Export contacts from Outlook as CSV (Comma Separated Values) and drop it above.',
      'Keep Source Encoding set to Windows-1252 (default for desktop Outlook CSVs).',
      'Click Process privately to download a crisp UTF-8 CSV ready for contacts.google.com.',
    ],
    whyPoints: [
      'Turns Windows-1252 Outlook exports into crisp UTF-8 cleanly.',
      'Handles up to 100 MB locally with zero personal phone numbers leaving your device.',
      'Pairs with Column Manager or Remove Duplicates if your Outlook folder had stale duplicates.',
    ],
    checklistTitle: 'Outlook -> Google Contacts migration checklist',
    checklistItems: [
      'Confirm names and accented characters look right in Preview before uploading to Google Contacts.',
      'Check phone number formatting stayed intact.',
      'Or convert the fixed CSV straight into vCard `.vcf` via CSV to VCF if importing onto iPhone/iCloud.',
    ],
    commonPitfalls: [
      {
        issue: 'Outlook CSV shows weird boxes or "?" in Google Contacts after import',
        fix: 'Converting Windows-1252 bytes to UTF-8 here repairs accented names and currency/note symbols.',
      },
      {
        issue: 'Outlook exported lots of empty columns or blank contacts',
        fix: 'Chain the output into Remove Empty Columns or Remove Duplicates before importing into Google.',
      },
    ],
    faqs: [
      {
        question: 'What if I want to import my Outlook contacts directly onto an iPhone instead?',
        answer:
          'Fix encoding here first, then click CSV to VCF on the completion screen to generate a standard vCard 3.0 `.vcf` file for iCloud or iPhone.',
      },
      {
        question: 'Are my private Outlook contacts saved on HappyCSV servers?',
        answer:
          'No. Address books stay 100% inside your browser.',
      },
    ],
  },
};
