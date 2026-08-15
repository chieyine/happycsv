"use client";

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { track } from '@vercel/analytics';

export default function TrackedProblemToolLink({ problem, toolSlug, toolTitle }: { problem: string; toolSlug: string; toolTitle: string }) {
  return (
    <Link
      href={`/tool/${toolSlug}`}
      onClick={() => track('problem_tool_clicked', { problem, tool: toolSlug })}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#10211f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24433d]"
    >
      Open {toolTitle} <ArrowRight className="h-4 w-4 text-[#b6ed76]" />
    </Link>
  );
}
