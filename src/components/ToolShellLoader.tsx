import type { ToolConfig } from '@/lib/registry';
import ToolShell from '@/components/ToolShell';

export default function ToolShellLoader({ tool }: { tool: ToolConfig }) {
  return <ToolShell key={tool.slug} tool={tool} />;
}
