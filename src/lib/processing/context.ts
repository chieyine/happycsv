import { defaultOptions } from '@/lib/tools/spec';
import type { FileResult, ProcessingAction, TableData, ToolOptions, WorkerEvent, WorkerMessage } from '@/lib/tools/types';
import { processBatch } from './batch';
import { assertTableSize, MAX_CELLS } from './limits';
import { parseFile, readAsBuffer, readAsText } from './table-io';
export interface ProcessingContext {
  action: ProcessingAction; files: File[]; options: ToolOptions; batchMode: boolean;
  parseFile: (file: File, sourceEncoding?: string) => Promise<TableData>;
  readAsText: typeof readAsText; readAsBuffer: typeof readAsBuffer;
  emit: (event: WorkerEvent) => void;
  processBatch: (action: ProcessingAction, files: File[], options: ToolOptions, process: (file: File, options: ToolOptions) => Promise<FileResult>) => Promise<void>;
}
export function createContext(message: WorkerMessage, emit: ProcessingContext['emit']): ProcessingContext {
  let parsedCells = 0;
  return { ...message, options: { ...defaultOptions(message.action), ...message.options }, batchMode: Boolean(message.batchMode), readAsText, readAsBuffer,
    parseFile: async (file, sourceEncoding) => {
      const table = await parseFile(file, message.action, sourceEncoding);
      parsedCells += table.data.length * table.headers.length;
      if (parsedCells > MAX_CELLS) throw new Error('Combined input exceeds 2 million cells. Process fewer files at a time.');
      assertTableSize(table.data.length, table.headers.length);
      return table;
    }, emit,
    processBatch: (action, files, options, process) => processBatch(emit, action, files, options, process),
  };
}
