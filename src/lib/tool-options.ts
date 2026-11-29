import type { ToolOptions } from './tools/types';

const numbers = new Set(['count', 'decimals', 'factor', 'rate', 'rows', 'rowsPerFile', 'sampleSize', 'threshold']);
const booleans = new Set(['autoFitColumns', 'includeBom']);
const arrays = new Set(['columns', 'columnsToKeep', 'columnOrder', 'newColumnOrder', 'idColumns']);
const maps = new Set(['columnRenames', 'contactMapping']);
const strings = new Set(['aggregation','algo','arrayHandling','caseType','column','columnField','columnName','columnToSplit','descriptionColumn','dialect','direction','endColumn','findText','flags','formula','fromCurrency','fromUnit','inputDelimiter','joinType','keyColumn','latitudeColumn','leftColumn','locale','locationColumn','longitudeColumn','method','mode','newColumnName','operator','order','outputDelimiter','pattern','phoneType','replaceText','replacement','rightColumn','rowField','selectedSheet','sheetName','sourceEncoding','startColumn','summaryColumn','tableName','toCurrency','toUnit','value','valueField','vcardVersion']);
/** Saved settings are a small validated subset; passwords and workbook metadata never persist. */
export function reusableOptions(options: object): ToolOptions {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(options)) {
    if (numbers.has(key) && typeof value === 'number' && Number.isFinite(value)) result[key] = value;
    else if (booleans.has(key) && typeof value === 'boolean') result[key] = value;
    else if (strings.has(key) && typeof value === 'string' && value.length <= 1000) result[key] = value;
    else if (arrays.has(key) && Array.isArray(value) && value.length <= 1000 && value.every(item => typeof item === 'string' && item.length <= 1000)) result[key] = value;
    else if (maps.has(key) && value && typeof value === 'object' && !Array.isArray(value)) {
      const entries = Object.entries(value);
      if (entries.length <= 1000 && entries.every(([name, item]) => name.length <= 1000 && typeof item === 'string' && item.length <= 1000)) result[key] = Object.fromEntries(entries);
    }
  }
  return result as ToolOptions;
}
