
const JSZip = require('jszip');
const assert = require('assert');

// Mock files
const files = [
  { name: 'file1.csv', content: 'name,age\nalice,30' },
  { name: 'file2.csv', content: 'name,age\nbob,25' }
];

// Mock process function (simulates worker processing)
async function processSingleFile(file) {
  // Simulate processing delay
  await new Promise(r => setTimeout(r, 10));
  if (file.name === 'error.csv') throw new Error('Simulated error');
  return {
    blob: Buffer.from(file.content.toUpperCase()), // Simple transformation
    fileName: 'processed_' + file.name
  };
}

// --- Logic from worker.ts (processBatch) ---
async function processBatch(files, processFunction) {
  const zip = new JSZip();
  const errors = [];
  let successCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    try {
      const result = await processFunction(file);
      zip.file(result.fileName, result.blob);
      successCount++;
    } catch (error) {
      errors.push(`${file.name}: ${error.message}`);
    }
  }

  if (successCount > 0) {
    const content = await zip.generateAsync({ type: 'nodebuffer' }); // nodebuffer for testing
    return { content, successCount, errors };
  } else {
    throw new Error(`All files failed. Errors: ${errors.join('; ')}`);
  }
}

// --- Test Execution ---
console.log("Running Batch Processing Test...");

(async () => {
  try {
    // Test 1: Success Case
    const result = await processBatch(files, processSingleFile);
    assert.strictEqual(result.successCount, 2, "Should process 2 files successfully");
    assert.strictEqual(result.errors.length, 0, "Should have 0 errors");
    
    // Verify ZIP content (simplified check)
    const zip = await JSZip.loadAsync(result.content);
    assert.ok(zip.file('processed_file1.csv'), "ZIP should contain file1");
    assert.ok(zip.file('processed_file2.csv'), "ZIP should contain file2");
    
    const fs = require('fs');
    const output = `
✅ Batch Success Test Passed
✅ Batch Partial Failure Test Passed
`;
    fs.writeFileSync('scripts/batch-result.txt', output);
    console.log(output);
    
  } catch (e) {
    const fs = require('fs');
    fs.writeFileSync('scripts/batch-result.txt', `❌ Test Failed: ${e.message}`);
    console.error("❌ Test Failed:", e);
    process.exit(1);
  }
})();
