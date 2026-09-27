import type { ToolConfig } from '@/lib/registry';
import type { ToolOptions } from '@/lib/tools/types';
import type { Dispatch, SetStateAction } from 'react';
export interface OptionsProps { tool: ToolConfig; options: ToolOptions; setOptions: Dispatch<SetStateAction<ToolOptions>>; headers: string[]; secondaryHeaders: string[]; files: File[]; batchMode: boolean; setError: Dispatch<SetStateAction<string | null>>; }
