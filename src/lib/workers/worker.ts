import { MAX_BATCH_FILES, MAX_BATCH_TOTAL_SIZE, MAX_FILE_SIZE } from '@/lib/constants';
import { processAnalysis } from '@/lib/processing/analysis';
import { processBinary } from '@/lib/processing/binary';
import { processCleaning } from '@/lib/processing/cleaning';
import { processContacts } from '@/lib/processing/contacts';
import { createContext } from '@/lib/processing/context';
import { processFormats } from '@/lib/processing/formats';
import { processInspect } from '@/lib/processing/inspect';
import { assertActionInput, assertOutput } from '@/lib/processing/limits';
import { processSecurity } from '@/lib/processing/security';
import { processTables } from '@/lib/processing/tables';
import { supportsBatch } from '@/lib/tools/spec';
import type { WorkerEvent, WorkerMessage } from '@/lib/tools/types';

const handlers = [processInspect, processTables, processCleaning, processFormats, processBinary, processAnalysis, processContacts, processSecurity];
const emit = (event: WorkerEvent) => {
  if (event.status === 'DONE') assertOutput(event.blob);
  self.postMessage(event);
};
self.onmessage = async ({ data }: MessageEvent<WorkerMessage>) => {
  try {
    if (!data || !Array.isArray(data.files)) throw new Error('Choose a file to process.');
    if (data.files.length > MAX_BATCH_FILES) throw new Error(`Choose at most ${MAX_BATCH_FILES} files.`);
    if (data.action !== 'MOCK_DATA' && !data.files.length) throw new Error('No file supplied.');
    if (data.files.some((file) => file.size > MAX_FILE_SIZE)) throw new Error('Files must be 100 MB or smaller.');
    if (data.files.reduce((sum, file) => sum + file.size, 0) > MAX_BATCH_TOTAL_SIZE) throw new Error('Combined files exceed the 500 MB job limit.');
    assertActionInput(data.action, data.files);
    if (data.batchMode && !supportsBatch(data.action)) throw new Error('This action does not support batch processing.');
    const context = createContext(data, emit);
    for (const handle of handlers) if (await handle(context)) return;
    throw new Error('This processing action is not supported.');
  } catch (error) {
    emit({ status: 'ERROR', message: error instanceof Error ? error.message : 'Processing failed. Check the file and try again.' });
  }
};
