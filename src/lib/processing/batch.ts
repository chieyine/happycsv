import { getOutputExtension } from '@/lib/tools/spec';
import type { ProcessingAction, ToolOptions, WorkerEvent } from '@/lib/tools/types';
import JSZip from 'jszip';
import { MAX_OUTPUT_BYTES, assertOutput } from './limits';
// Helper: Get output filename for batch processing
const getOutputFileName = (inputName: string, action: string): string => {
  const baseName = inputName.replace(/\.[^/.]+$/, ''); // Remove extension
  const ext = getOutputExtension(action, '.csv');
  return `${baseName}_processed${ext}`;
};

export async function processBatch(
  emit: (event: WorkerEvent) => void,
  action: ProcessingAction,
  files: File[],
  options: ToolOptions,
  processFunction: (file: File, opts: ToolOptions) => Promise<{ blob: Blob; fileName: string }>
): Promise<void> {
  const zip = new JSZip();
  const errors: string[] = [];
  const outputNames = new Set<string>();
  let successCount = 0;
  let outputBytes = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      // Report progress
      const progress = Math.round((i / files.length) * 100);
      emit({
        status: 'PROGRESS',
        progress,
        message: `Processing file ${i + 1} of ${files.length}: ${file.name}`
      });

      // Process individual file
      const result = await processFunction(file, options);
      
      assertOutput(result.blob);
      if (outputBytes + result.blob.size > MAX_OUTPUT_BYTES) throw new Error('Combined batch output exceeds 128 MB.');
      outputBytes += result.blob.size;
      // Add to ZIP
      const baseFileName = getOutputFileName(file.name, action);
      let fileName = baseFileName; let suffix = 2;
      while (outputNames.has(fileName)) fileName = baseFileName.replace(/(\.[^.]+)$/, `_${suffix++}$1`);
      outputNames.add(fileName);
      zip.file(fileName, result.blob);
      successCount++;
      emit({
        status: 'PROGRESS',
        progress: Math.round(((i + 1) / files.length) * 100),
        message: `Finished file ${i + 1} of ${files.length}: ${file.name}`
      });
      
    } catch (error) {
      console.error(`Error processing ${file.name}:`, error);
      errors.push(`${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Continue processing remaining files (Option B: continue on failure)
    }
  }

  // Generate ZIP
  if (successCount > 0) {
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    
    let fileName = 'batch_results.zip';
    if (errors.length > 0) {
      fileName = `batch_results_${successCount}_of_${files.length}.zip`;
    }
    
    emit({
      status: 'DONE',
      blob: zipBlob,
      fileName,
      message: errors.length > 0 ? `Completed ${successCount}/${files.length} files. Errors: ${errors.join('; ')}` : undefined
    });
  } else {
    throw new Error(`All files failed to process. Errors: ${errors.join('; ')}`);
  }
}

