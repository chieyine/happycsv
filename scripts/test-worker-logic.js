// Quick test to verify CSV processing logic
const Papa = require('papaparse');
const fs = require('fs');
const path = require('path');

// Read test file
const testFile = fs.readFileSync(path.join(__dirname, '../test-files/with-duplicates.csv'), 'utf8');
console.log('=== INPUT FILE ===');
console.log(testFile);

// Parse it
const result = Papa.parse(testFile, { header: true, skipEmptyLines: true });
console.log('\n=== PARSED ROWS ===');
console.log(`Total rows: ${result.data.length}`);
console.log('Headers:', result.meta.fields);

// Deduplicate
const seenHashes = new Set();
const unique = result.data.filter(row => {
  const hash = JSON.stringify(row);
  if (seenHashes.has(hash)) {
    return false;
  }
  seenHashes.add(hash);
  return true;
});

console.log(`\n=== DEDUPLICATED ===`);
console.log(`Unique rows: ${unique.length}`);
console.log(`Duplicates removed: ${result.data.length - unique.length}`);

// Re-create output
const output = Papa.unparse(unique, { columns: result.meta.fields });
console.log('\n=== OUTPUT CSV ===');
console.log(output);

// Verify newlines
console.log('\n=== NEWLINE CHECK ===');
const lines = output.split('\n');
console.log(`Lines in output: ${lines.length}`);
console.log('First 3 lines:');
lines.slice(0, 3).forEach((line, i) => console.log(`  ${i+1}: ${line}`));
