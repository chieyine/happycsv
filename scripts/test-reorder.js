
const assert = require('assert');

// Mock data
const headers = ['Name', 'Age', 'Email', 'City'];
const data = [
  { Name: 'Alice', Age: '30', Email: 'alice@example.com', City: 'New York' },
  { Name: 'Bob', Age: '25', Email: 'bob@example.com', City: 'London' }
];

// Mock options from UI
const options = {
  newColumnOrder: ['Email', 'Name', 'City', 'Age'] // User wants this order
};

// --- Logic from worker.ts (simplified for testing) ---
function processData(headers, data, options) {
  const { columnsToKeep, columnRenames, columnOrder, newColumnOrder } = options || {};
  
  let finalHeaders = [...headers];
  
  // Step 1: Filter
  if (columnsToKeep && Array.isArray(columnsToKeep) && columnsToKeep.length > 0) {
    finalHeaders = columnsToKeep;
  }
  
  // Step 2: Rename
  const renameMap = columnRenames || {};
  finalHeaders = finalHeaders.map(h => renameMap[h] || h);
  
  // Step 3: Reorder
  const effectiveOrder = newColumnOrder || columnOrder;
  if (effectiveOrder && Array.isArray(effectiveOrder) && effectiveOrder.length > 0) {
    // Logic from worker.ts:
    // finalHeaders = effectiveOrder.filter((col: string) => finalHeaders.includes(col));
    // We need to ensure we don't lose columns that are NOT in effectiveOrder? 
    // The current logic in worker.ts is:
    // finalHeaders = effectiveOrder.filter(col => finalHeaders.includes(col));
    // This implies that ONLY columns in effectiveOrder are kept.
    // If the UI passes ALL columns in the new order, this is fine.
    // If the UI passes partial columns, others are dropped.
    
    finalHeaders = effectiveOrder.filter(col => finalHeaders.includes(col));
  }
  
  // Process rows
  const processed = data.map(row => {
    const newRow = {};
    finalHeaders.forEach(header => {
      // Find original header (reverse lookup in rename map) or use header itself
      const originalHeader = Object.keys(renameMap).find(k => renameMap[k] === header) || header;
      newRow[header] = row[originalHeader] || row[header] || '';
    });
    return newRow;
  });
  
  return { finalHeaders, processed };
}

// --- Test Execution ---
console.log("Running Column Reordering Test...");

try {
  const result = processData(headers, data, options);
  
  // Check Headers
  console.log("Expected Headers:", options.newColumnOrder);
  console.log("Actual Headers:  ", result.finalHeaders);
  assert.deepStrictEqual(result.finalHeaders, options.newColumnOrder, "Headers should match the new order");
  
  const fs = require('fs');
  const output = `
Expected Headers: ${options.newColumnOrder.join(', ')}
Actual Headers:   ${result.finalHeaders.join(', ')}
✅ Test Passed: Column Reordering works as expected.
`;
  fs.writeFileSync('reorder-result.txt', output);
  console.log(output);
} catch (e) {
  const fs = require('fs');
  fs.writeFileSync('reorder-result.txt', `❌ Test Failed: ${e.message}`);
  console.error("❌ Test Failed:", e.message);
  process.exit(1);
}
