import { LANDING_CONTENT_PLATFORMS } from './landing-content-platforms';
import { LANDING_CONTENT_WORKFLOWS } from './landing-content-workflows';
import { getToolSEO, type ToolSEO } from './seo-content';

const ALL_LANDING_CONTENT = {
  ...LANDING_CONTENT_PLATFORMS,
  ...LANDING_CONTENT_WORKFLOWS,
};

export interface LandingPageConfig {
  slug: string;
  toolSlug: string;
  seo: ToolSEO;
  indexable?: boolean;
}

const definitions: Array<Omit<LandingPageConfig, 'seo'> & { seo: Pick<ToolSEO, 'h1Title' | 'relatedTools' | 'relatedArticles'> }> = [
  // ==========================================
  // E-COMMERCE PLATFORMS (Migrate & Manage)
  // ==========================================

  // Shopify
  {
    slug: 'convert-shopify-csv-to-excel',
    toolSlug: 'csv-to-excel',
    seo: {
      h1Title: 'Convert Shopify CSV to Excel - View Product Data',
      relatedTools: ['excel-to-csv', 'split-large-file'],
      relatedArticles: ['shopify-product-csv']
    }
  },
  {
    slug: 'prepare-csv-for-shopify-import',
    toolSlug: 'repair-csv',
    seo: {
      h1Title: 'Prepare CSV for Shopify Import - Fix Formatting Errors',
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
      relatedTools: ['excel-to-csv', 'find-replace'],
      relatedArticles: ['import-products-woocommerce']
    }
  },
  {
    slug: 'clean-woocommerce-import-csv',
    toolSlug: 'trim-whitespace',
    seo: {
      h1Title: 'Clean WooCommerce Import CSV - Fix Import Errors',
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
      relatedTools: ['column-manager', 'split-large-file'],
      relatedArticles: ['import-csv-to-salesforce']
    }
  },
  {
    slug: 'prepare-csv-for-salesforce-import',
    toolSlug: 'fix-encoding',
    seo: {
      h1Title: 'Prepare CSV for Salesforce Import - Fix Encoding (UTF-8)',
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
      relatedTools: ['trim-whitespace', 'case-converter'],
      relatedArticles: ['import-csv-to-hubspot', 'remove-duplicates-csv']
    }
  },
  {
    slug: 'split-hubspot-export',
    toolSlug: 'split-large-file',
    seo: {
      h1Title: 'Split HubSpot Export - Manage Large Contact Lists',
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
      relatedTools: ['merge-csv', 'standardize-dates'],
      relatedArticles: ['import-transactions-quickbooks']
    }
  },
  {
    slug: 'convert-csv-to-qbo-format',
    toolSlug: 'standardize-dates',
    seo: {
      h1Title: 'Format CSV for QuickBooks - Fix Date Formats',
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
      relatedTools: ['trim-whitespace', 'case-converter'],
      relatedArticles: ['clean-email-lists']
    }
  },
  {
    slug: 'format-csv-for-mailchimp-import',
    toolSlug: 'fix-encoding',
    seo: {
      h1Title: 'Format CSV for Mailchimp Import - Fix Encoding',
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
      relatedTools: ['repair-csv', 'remove-duplicates'],
      relatedArticles: ['fix-csv-encoding-issues']
    }
  },
  {
    slug: 'merge-contact-lists-csv',
    toolSlug: 'merge-csv',
    seo: {
      h1Title: 'Merge Contact Lists - Combine CSV Contacts',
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
    seo: {
      h1Title: 'Convert CSV to MySQL INSERT - Generate SQL Queries',
      relatedTools: ['csv-to-json', 'excel-to-csv'],
      relatedArticles: ['generate-sql-insert-from-csv', 'import-csv-database']
    }
  },
  {
    slug: 'convert-csv-to-postgresql-insert',
    toolSlug: 'csv-to-sql',
    seo: {
      h1Title: 'Convert CSV to PostgreSQL INSERT - Generate SQL',
      relatedTools: ['csv-to-json', 'excel-to-csv'],
      relatedArticles: ['generate-sql-insert-from-csv', 'import-csv-database']
    }
  },
  {
    slug: 'convert-csv-to-sqlite-insert',
    toolSlug: 'csv-to-sql',
    seo: {
      h1Title: 'Convert CSV to SQLite INSERT - Mobile Dev Tool',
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
      relatedTools: ['csv-to-json', 'minify-json'],
      relatedArticles: ['convert-json-to-csv']
    }
  },
  {
    slug: 'minify-geojson',
    toolSlug: 'minify-json',
    seo: {
      h1Title: 'Minify GeoJSON - Compress Map Data',
      relatedTools: ['json-to-csv', 'csv-to-json'],
      relatedArticles: ['convert-json-to-csv']
    }
  },
  {
    slug: 'format-json-file',
    toolSlug: 'prettify-json',
    seo: {
      h1Title: 'Format JSON Files Online - Pretty Print JSON',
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
      relatedTools: ['split-by-column', 'merge-csv'],
      relatedArticles: ['split-large-csv-files']
    }
  },
  {
    slug: 'split-csv-by-date',
    toolSlug: 'split-by-column',
    seo: {
      h1Title: 'Split CSV by Exact Date Value',
      relatedTools: ['standardize-dates', 'split-large-file'],
      relatedArticles: ['split-large-csv-files']
    }
  },
  {
    slug: 'split-csv-by-email-domain',
    toolSlug: 'split-by-column',
    seo: {
      h1Title: 'Split CSV by Email Domain - Segment Users',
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
      relatedTools: ['excel-to-csv', 'split-large-file'],
      relatedArticles: ['merge-multiple-csv-files', 'convert-excel-to-csv']
    }
  },
  {
    slug: 'merge-excel-sheets-into-one',
    toolSlug: 'excel-to-csv',
    seo: {
      h1Title: 'Merge Excel Sheets into One - Combine Tabs',
      relatedTools: ['merge-csv', 'csv-to-excel'],
      relatedArticles: ['convert-excel-to-csv']
    }
  },
  {
    slug: 'combine-csv-files-in-folder',
    toolSlug: 'merge-csv',
    seo: {
      h1Title: 'Combine CSV Files in Folder - Bulk Merge',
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
      relatedTools: ['trim-whitespace', 'find-replace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },
  {
    slug: 'remove-spaces-from-excel-cells',
    toolSlug: 'trim-whitespace',
    seo: {
      h1Title: 'Remove Spaces from Excel Cells - Trim Whitespace',
      relatedTools: ['remove-empty-rows', 'find-replace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },
  {
    slug: 'capitalize-names-in-csv',
    toolSlug: 'case-converter',
    seo: {
      h1Title: 'Capitalize Names in CSV - Title Case Converter',
      relatedTools: ['trim-whitespace', 'find-replace'],
      relatedArticles: ['how-to-clean-csv-data']
    }
  },
  {
    slug: 'find-duplicates-in-excel-column',
    toolSlug: 'remove-duplicates',
    seo: {
      h1Title: 'Find Duplicates in Excel Column - Dedupe List',
      relatedTools: ['compare-files', 'split-by-column'],
      relatedArticles: ['remove-duplicates-csv']
    }
  },
  {
    slug: 'replace-text-in-multiple-files',
    toolSlug: 'find-replace',
    seo: {
      h1Title: 'Replace Text in Multiple Files - Batch Find & Replace',
      relatedTools: ['case-converter', 'column-manager'],
      relatedArticles: ['find-and-replace-in-csv']
    }
  },
  {
    slug: 'convert-excel-to-pipe-delimited',
    toolSlug: 'excel-to-csv',
    seo: {
      h1Title: 'Convert Excel to Pipe Delimited Text',
      relatedTools: ['change-csv-delimiter', 'find-replace', 'csv-to-excel'],
      relatedArticles: ['csv-delimiters-explained']
    }
  },
  {
    slug: 'convert-large-csv-to-json',
    toolSlug: 'csv-to-json',
    seo: {
      h1Title: 'Convert Large CSV to JSON',
      relatedTools: ['split-large-file', 'json-to-csv'],
      relatedArticles: ['csv-to-json', 'split-large-csv-files']
    }
  }
];

export const LANDING_PAGES: LandingPageConfig[] = definitions.map(page => {
  const behavior = getToolSEO(page.toolSlug);
  if (!behavior) throw new Error('Unknown landing-page tool: ' + page.toolSlug);
  const richContent = ALL_LANDING_CONTENT[page.slug];
  if (!richContent) throw new Error('Missing rich landing-page content for: ' + page.slug);
  return {
    ...page,
    seo: {
      ...behavior,
      ...richContent,
      hasUniqueFaqs: richContent.faqs.length > 0,
      relatedTools: page.seo.relatedTools,
      relatedArticles: page.seo.relatedArticles,
    },
  };
});

export const getLandingPage = (slug: string) => LANDING_PAGES.find(p => p.slug === slug);

// Every enriched landing page with unique workflowContext, checklistItems, commonPitfalls,
// and platform-specific FAQs is eligible for indexing when indexable !== false.
const INDEXABLE_LANDING_PAGES = new Set(LANDING_PAGES.map(page => page.slug));

export const isLandingPageIndexable = (page: LandingPageConfig) =>
  page.indexable !== false && INDEXABLE_LANDING_PAGES.has(page.slug);

export const getLandingPagesForTool = (toolSlug: string) =>
  LANDING_PAGES.filter((page) => isLandingPageIndexable(page) && page.toolSlug === toolSlug);
