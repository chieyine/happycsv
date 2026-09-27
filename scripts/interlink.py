import os
import re
# import frontmatter (Removed dependency)

BLOG_DIR = 'blog'
DOMAIN = 'https://happycsv.com'

# Manual mapping to ensure quality anchor text
# Filename -> [List of phrases to link]
LINK_MAP = {
    'anonymize-csv-data.md': ['anonymize CSV data', 'mask sensitive data', 'anonymize data'],
    'batch-convert-excel-to-csv.md': ['batch convert Excel to CSV', 'convert multiple Excel files'],
    'best-free-csv-viewers.md': ['best free CSV viewers', 'CSV viewer', 'open large CSV'],
    'clean-email-lists.md': ['clean email lists', 'verify email list', 'email list cleaning'],
    'combine-csv-multiple-folders.md': ['combine CSV files from multiple folders', 'merge CSVs from subfolders'],
    'compare-two-csv-files.md': ['compare two CSV files', 'compare CSVs', 'find differences in CSV'],
    'convert-csv-to-excel-formatting.md': ['convert CSV to Excel with formatting', 'format CSV as table'],
    'convert-csv-to-xml.md': ['convert CSV to XML', 'CSV to XML'],
    'convert-csv-to-yaml.md': ['convert CSV to YAML', 'CSV to YAML'],
    'convert-excel-to-csv.md': ['convert Excel to CSV', 'save Excel as CSV'],
    'convert-json-to-csv.md': ['convert JSON to CSV', 'JSON to CSV'],
    'convert-multi-sheet-excel-to-csv.md': ['convert multi-sheet Excel', 'export all Excel sheets'],
    'csv-delimiters-explained.md': ['CSV delimiters', 'comma separated values', 'semicolon delimiter'],
    'csv-file-size-limits.md': ['CSV file size limits', 'max CSV rows'],
    'csv-to-json.md': ['CSV to JSON', 'convert CSV to JSON'],
    'csv-vs-xlsx-vs-txt.md': ['CSV vs XLSX', 'CSV vs TXT'],
    'csv-wont-open-excel.md': ['CSV won\'t open in Excel', 'Excel not opening CSV'],
    'excel-changes-numbers.md': ['Excel changes numbers', 'Excel scientific notation'],
    'excel-vs-csv.md': ['Excel vs CSV', 'difference between Excel and CSV'],
    'facebook-lead-reports.md': ['Facebook lead reports', 'Facebook CSV'],
    'find-and-replace-in-csv.md': ['find and replace in CSV', 'bulk edit CSV'],
    'fix-csv-encoding-issues.md': ['fix CSV encoding', 'CSV encoding issues', 'UTF-8 encoding'],
    'fix-csv-parsing-errors.md': ['fix CSV parsing errors', 'CSV parse error'],
    'generate-sql-insert-from-csv.md': ['generate SQL INSERT', 'CSV to SQL'],
    'how-to-clean-csv-data.md': ['clean CSV data', 'cleaning CSV files'],
    'how-to-create-csv-file.md': ['create a CSV file', 'make a CSV file'],
    'how-to-open-csv-files.md': ['how to open CSV files', 'opening CSV files'],
    'import-csv-database.md': ['import CSV to database', 'import CSV into SQL'],
    'import-csv-to-hubspot.md': ['import CSV to HubSpot', 'HubSpot import'],
    'import-csv-to-salesforce.md': ['import CSV to Salesforce', 'Salesforce import'],
    'import-products-woocommerce.md': ['import products to WooCommerce', 'WooCommerce import'],
    'import-transactions-quickbooks.md': ['import transactions to QuickBooks', 'QuickBooks import'],
    'merge-csv-different-headers.md': ['merge CSV with different headers', 'combine mismatched CSVs'],
    'merge-csv-order-by-date.md': ['merge CSV in order', 'sort merged CSV'],
    'merge-mailchimp-exports.md': ['merge Mailchimp exports', 'combine Mailchimp lists'],
    'merge-multiple-csv-files.md': ['merge multiple CSV files', 'combine CSV files'],
    'prepare-csv-for-pandas.md': ['prepare CSV for Pandas', 'Pandas read_csv'],
    'remove-duplicates-csv.md': ['remove duplicates from CSV', 'deduplicate CSV'],
    'remove-empty-rows-csv.md': ['remove empty rows', 'delete blank lines'],
    'repair-broken-csv-files.md': ['repair broken CSV', 'fix corrupted CSV'],
    'shopify-product-csv.md': ['Shopify product CSV', 'Shopify import'],
    'split-csv-by-date.md': ['split CSV by date', 'split CSV by year'],
    'split-large-csv-files.md': ['split large CSV files', 'split CSV'],
    'transpose-csv-data.md': ['transpose CSV data', 'rotate CSV'],
    'what-is-csv-file.md': ['what is a CSV file', 'CSV file format']
}

def parse_frontmatter(content):
    if content.startswith('---'):
        parts = content.split('---', 2)
        if len(parts) >= 3:
            return parts[1], parts[2]
    return None, content

def link_content(content, current_filename):
    # Split by code blocks to avoid editing code
    # Regex for code blocks: ```...```
    # We also want to avoid existing links: [text](url)
    # And headers: # Header
    
    # Strategy:
    # 1. Identify "safe" text regions.
    # 2. In safe regions, search for keywords.
    # 3. Replace only the first occurrence of each keyword type across the whole file?
    #    Or first occurrence in the file.
    
    # Let's do a simpler pass:
    # Iterate through our LINK_MAP.
    # For each target, try to find its keywords in the content.
    # If found, replace ONLY the first occurrence that is NOT inside a link/code/header.
    
    linked_targets = set()
    
    # Sort targets by priority? Or random?
    # Maybe sort by length of keyword to match longest phrases first
    
    all_keywords = []
    for filename, phrases in LINK_MAP.items():
        if filename == current_filename or not os.path.isfile(os.path.join(BLOG_DIR, filename)):
            continue
        for phrase in phrases:
            all_keywords.append((phrase, filename))
            
    # Sort by phrase length descending
    all_keywords.sort(key=lambda x: len(x[0]), reverse=True)
    
    new_content = content
    
    for phrase, filename in all_keywords:
        if filename in linked_targets:
            continue # Already linked to this article
            
        # Regex to find phrase NOT inside [...] or (...) or ```...``` or `...`
        # This is hard with single regex.
        # Alternative: Split content into tokens.
        
        # Let's use a placeholder approach.
        # 1. Mask code blocks
        # 2. Mask existing links
        # 3. Mask headers
        # 4. Search and replace
        # 5. Unmask
        
        masked_content = new_content
        masks = {}
        mask_counter = 0
        
        def mask_match(match):
            nonlocal mask_counter
            token = f"__MASK_{mask_counter}__"
            masks[token] = match.group(0)
            mask_counter += 1
            return token

        # Mask code blocks ```...```
        masked_content = re.sub(r'```[\s\S]*?```', mask_match, masked_content)
        
        # Mask inline code `...`
        masked_content = re.sub(r'`[^`\n]+`', mask_match, masked_content)
        
        # Mask existing links [text](url)
        masked_content = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', mask_match, masked_content)
        
        # Mask headers # ...
        masked_content = re.sub(r'^#+ .*$', mask_match, masked_content, flags=re.MULTILINE)
        
        # Now search for the phrase (case insensitive)
        # Use \b for word boundaries if it starts/ends with word char
        pattern = re.escape(phrase)
        if re.match(r'\w', phrase[0]):
            pattern = r'\b' + pattern
        if re.match(r'\w', phrase[-1]):
            pattern = pattern + r'\b'
            
        # Find first match
        match = re.search(pattern, masked_content, flags=re.IGNORECASE)
        
        if match:
            # Replace
            start, end = match.span()
            original_text = masked_content[start:end]
            slug = filename.replace('.md', '')
            link = f"[{original_text}]({DOMAIN}/blog/{slug})"
            
            masked_content = masked_content[:start] + link + masked_content[end:]
            linked_targets.add(filename)
            
            # Reconstruct content with masks
            # We have to be careful because we modified the string, so indexes for masks might be off?
            # No, masks are unique tokens. We just replace them back.
            
            # Unmask
            for token, original in masks.items():
                masked_content = masked_content.replace(token, original)
                
            new_content = masked_content
            
    return new_content

def main():
    files = [f for f in os.listdir(BLOG_DIR) if f.endswith('.md')]
    print(f"Found {len(files)} blog posts.")
    
    for filename in files:
        filepath = os.path.join(BLOG_DIR, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        frontmatter, body = parse_frontmatter(content)
        
        if frontmatter:
            # Reconstruct frontmatter block
            fm_block = f"---{frontmatter}---"
            new_body = link_content(body, filename)
            new_content = fm_block + new_body
        else:
            # No frontmatter found, process whole file
            new_content = link_content(content, filename)
        
        if new_content != content:
            print(f"Updating {filename}...")
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
        else:
            print(f"No changes for {filename}")

if __name__ == '__main__':
    main()
