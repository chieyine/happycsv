import { MAX_BATCH_FILES, MAX_BATCH_TOTAL_SIZE, MAX_FILE_SIZE } from '@/lib/constants';
import type { WorkerEvent, WorkerMessage } from '@/lib/tools/types';
import { assertActionInput, JOB_TIMEOUT_MS } from './limits';

export interface ProcessingRunner {
  onmessage: ((event: MessageEvent<WorkerEvent>) => void) | null;
  onerror: (() => void) | null;
  postMessage(message: WorkerMessage): void;
  terminate(): void;
}
/** One cancellable job per runner; every execution receives a hard deadline. */
export function createProcessingRunner(): ProcessingRunner {
  let worker: Worker | undefined;
  let controller: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let active = true;
  const stop = () => { clearTimeout(timer); controller?.abort(); worker?.terminate(); worker = undefined; };
  let generation = 0;
  const runner: ProcessingRunner = {
    onmessage: null, onerror: null,
    postMessage(message) {
      stop(); active = true;
      const job = ++generation;
      const emit = (data: WorkerEvent) => {
        if (!active || job !== generation) return;
        if (data.status !== 'PROGRESS') clearTimeout(timer);
        runner.onmessage?.(new MessageEvent('message', { data }));
      };
      try {
        if (message.files.length > MAX_BATCH_FILES || message.files.some(file => file.size > MAX_FILE_SIZE) || message.files.reduce((sum, file) => sum + file.size, 0) > MAX_BATCH_TOTAL_SIZE) throw new Error('The selected files exceed the file or batch limit.');
        assertActionInput(message.action, message.files);
        timer = setTimeout(() => { stop(); emit({ status: 'ERROR', message: 'Processing exceeded two minutes. Split the file or narrow the operation, then try again.' }); active = false; }, JOB_TIMEOUT_MS);
        if (message.action === 'PDF_TO_CSV') {
          controller = new AbortController();
          const signal = controller.signal;
          void (async () => {
            try {
              const { extractPdf } = await import('./pdf-client');
              if (signal.aborted) return;
              if (message.batchMode && message.files.length > 1) {
                const { processBatch } = await import('./batch');
                await processBatch(emit, message.action, message.files, message.options || {}, file => extractPdf(file, signal, () => {}));
              } else {
                const result = await extractPdf(message.files[0], signal, progress => emit({ status: 'PROGRESS', progress }));
                emit({ status: 'DONE', ...result });
              }
            } catch (error) { if (!signal.aborted) emit({ status: 'ERROR', message: error instanceof Error ? error.message : 'PDF extraction failed.' }); }
          })();
        } else {
          worker = new Worker(new URL('@/lib/workers/worker.ts', import.meta.url));
          worker.onmessage = ({ data }: MessageEvent<WorkerEvent>) => emit(data);
          worker.onerror = () => { if (!active || job !== generation) return; stop(); runner.onerror?.(); };
          worker.postMessage(message);
        }
      } catch (error) { emit({ status: 'ERROR', message: error instanceof Error ? error.message : 'Could not start processing.' }); }
    },
    terminate() { active = false; generation++; stop(); },
  };
  return runner;
}
