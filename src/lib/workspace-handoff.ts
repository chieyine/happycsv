export interface WorkspaceHandoff {
  file: File;
  fromToolSlug: string;
  fromToolTitle: string;
  targetSlug: string;
  createdAt: number;
}

const HANDOFF_TTL_MS = 60_000;
let pendingHandoff: WorkspaceHandoff | null = null;

/** Store a converted or cleaned file in memory for the next tool in the workflow. */
export function setWorkspaceHandoff(handoff: Omit<WorkspaceHandoff, 'createdAt'>): void {
  pendingHandoff = {
    ...handoff,
    createdAt: Date.now(),
  };
}

/** Read and clear the pending handoff only when it matches the active target tool. */
export function consumeWorkspaceHandoff(targetSlug: string): WorkspaceHandoff | null {
  if (!pendingHandoff) return null;
  if (Date.now() - pendingHandoff.createdAt > HANDOFF_TTL_MS) {
    pendingHandoff = null;
    return null;
  }
  if (pendingHandoff.targetSlug !== targetSlug) {
    return null;
  }
  const current = pendingHandoff;
  pendingHandoff = null;
  return current;
}

/** Check whether a generated filename matches any extension accepted by a target tool. */
export function fileMatchesToolAccepts(fileName: string, accepts: Record<string, string[]>): boolean {
  const lower = fileName.trim().toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  if (dotIdx < 0) return false;
  const ext = lower.slice(dotIdx);
  const acceptedExts = Object.values(accepts)
    .flat()
    .map((item) => item.trim().toLowerCase());
  return acceptedExts.includes(ext);
}
