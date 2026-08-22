"use client";

import { useCallback, useEffect, useState } from "react";

const DB_NAME = "happycsv-workspace";
const DB_VERSION = 1;
const STORE = "resume-sessions";

export type ResumeSession = {
  toolSlug: string;
  savedAt: number;
  options: Record<string, unknown>;
  files: File[];
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE, { keyPath: "toolSlug" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = run(tx.objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

const MAX_RESUME_FILES_BYTES = 200 * 1024 * 1024;

/**
 * Persists the current tool's files + options to IndexedDB so an accidental
 * refresh does not destroy an in-progress configuration. Files never leave
 * the device — they are structured-cloned into local storage only.
 */
export function useResumeSession(toolSlug: string) {
  const [savedSession, setSavedSession] = useState<ResumeSession | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (typeof indexedDB === "undefined") return;
        const session = await withStore<ResumeSession | undefined>("readonly", (store) => store.get(toolSlug) as IDBRequest<ResumeSession | undefined>);
        if (!cancelled && session && session.files.length > 0) {
          const totalBytes = session.files.reduce((sum, file) => sum + file.size, 0);
          if (totalBytes <= MAX_RESUME_FILES_BYTES) setSavedSession(session);
          else void withStore("readwrite", (store) => store.delete(toolSlug));
        }
      } catch {
        // IndexedDB unavailable (private mode, quota) — resume is best-effort.
      }
    })();
    return () => { cancelled = true; };
  }, [toolSlug]);

  const saveSession = useCallback(async (files: File[], options: Record<string, unknown>) => {
    try {
      if (typeof indexedDB === "undefined" || files.length === 0) return;
      const session: ResumeSession = { toolSlug, savedAt: Date.now(), options, files: [...files] };
      await withStore("readwrite", (store) => store.put(session));
      setSavedSession(session);
    } catch {
      // Best-effort only.
    }
  }, [toolSlug]);

  const clearSession = useCallback(async () => {
    setSavedSession(null);
    try {
      if (typeof indexedDB === "undefined") return;
      await withStore("readwrite", (store) => store.delete(toolSlug));
    } catch {
      // Ignore.
    }
  }, [toolSlug]);

  return { savedSession, saveSession, clearSession };
}
