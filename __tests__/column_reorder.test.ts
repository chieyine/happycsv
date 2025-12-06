
import { describe, it, expect } from 'vitest';

// Logic extracted from worker.ts for testing purposes
// In a real scenario, this should be exported from a shared utility
function processHeaders(headers: string[], options: any) {
  const { columnsToKeep, columnRenames, columnOrder, newColumnOrder } = options || {};
  
  let finalHeaders = [...headers];
  
  // Step 1: Filter
  if (columnsToKeep && Array.isArray(columnsToKeep) && columnsToKeep.length > 0) {
    finalHeaders = columnsToKeep;
  }
  
  // Step 2: Rename
  const renameMap: Record<string, string> = columnRenames || {};
  finalHeaders = finalHeaders.map(h => renameMap[h] || h);
  
  // Step 3: Reorder
  const effectiveOrder = newColumnOrder || columnOrder;
  if (effectiveOrder && Array.isArray(effectiveOrder) && effectiveOrder.length > 0) {
    // Logic from worker.ts:
    // finalHeaders = effectiveOrder.filter((col: string) => finalHeaders.includes(col));
    finalHeaders = effectiveOrder.filter((col: string) => finalHeaders.includes(col));
  }
  
  return finalHeaders;
}

describe('Column Reordering Logic', () => {
  const headers = ['Name', 'Age', 'Email', 'City'];

  it('should reorder columns based on newColumnOrder', () => {
    const options = {
      newColumnOrder: ['Email', 'Name', 'City', 'Age']
    };
    const result = processHeaders(headers, options);
    expect(result).toEqual(['Email', 'Name', 'City', 'Age']);
  });

  it('should ignore columns in newColumnOrder that do not exist', () => {
    const options = {
      newColumnOrder: ['Email', 'Name', 'City', 'Age', 'Country'] // Country doesn't exist
    };
    const result = processHeaders(headers, options);
    expect(result).toEqual(['Email', 'Name', 'City', 'Age']);
  });

  it('should remove columns not present in newColumnOrder', () => {
    const options = {
      newColumnOrder: ['Name', 'Email'] // Age and City removed
    };
    const result = processHeaders(headers, options);
    expect(result).toEqual(['Name', 'Email']);
  });

  it('should handle renaming before reordering', () => {
    const options = {
      columnRenames: { 'Name': 'FullName', 'Age': 'Years' },
      newColumnOrder: ['Years', 'FullName', 'Email', 'City']
    };
    // Note: The reorder list must use the NEW names if renaming happens first
    // In worker.ts logic: 
    // 1. Filter (original names)
    // 2. Rename (maps original -> new)
    // 3. Reorder (uses current state of headers, which are NEW names)
    
    const result = processHeaders(headers, options);
    expect(result).toEqual(['Years', 'FullName', 'Email', 'City']);
  });
  
  it('should handle filtering before reordering', () => {
    const options = {
      columnsToKeep: ['Name', 'Email'], // Filter first
      newColumnOrder: ['Email', 'Name'] // Then reorder
    };
    const result = processHeaders(headers, options);
    expect(result).toEqual(['Email', 'Name']);
  });
});
