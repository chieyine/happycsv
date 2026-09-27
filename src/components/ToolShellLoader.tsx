'use client';

import type { ToolConfig } from '@/lib/registry';
import dynamic from 'next/dynamic';

const ToolShell = dynamic(() => import('@/components/ToolShell'), {
  ssr: false,
  loading: () => (
    <div
      className="mx-auto flex min-h-[520px] max-w-4xl items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-xl"
      role="status"
      aria-live="polite"
    >
      <span className="text-sm font-medium text-slate-500">Preparing your private workspace…</span>
    </div>
  ),
});

export default function ToolShellLoader({ tool }: { tool: ToolConfig }) {
  return <ToolShell key={tool.slug} tool={tool} />;
}
