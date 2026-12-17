import type { ToolConfig } from '@/lib/registry';
import type { NextTool } from '@/lib/related-tools';
import ToolShell from '@/components/ToolShell';

export default function ToolShellLoader({ tool, nextTools }: { tool: ToolConfig; nextTools?: NextTool[] }) {
  return <ToolShell key={tool.slug} tool={tool} nextTools={nextTools} />;
}
