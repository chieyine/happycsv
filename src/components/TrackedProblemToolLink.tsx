"use client";

import { track } from '@vercel/analytics';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function TrackedProblemToolLink({ problem, toolSlug, toolTitle }: { problem: string; toolSlug: string; toolTitle: string }) {
  return (
    <Link
      href={`/tool/${toolSlug}`}
      onClick={() => track('problem_tool_clicked', { problem, tool: toolSlug })}
      className="btn-ink"
    >
      Open {toolTitle} <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}
