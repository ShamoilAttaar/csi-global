"use client";

import { useCallback } from "react";
import { HISTORY_MAX_ENTRIES, HISTORY_STORAGE_KEY } from "@/lib/constants";
import type { EstimateResult, HistoryEntry } from "@/lib/types";
import { useLocalStorage } from "./use-local-storage";

/** Monotonic-ish id without external deps; collisions are irrelevant for a UI list. */
function makeId(): string {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/**
 * Custom hook managing the estimate history in localStorage. Shared between the
 * estimator page (writes) and the history page (reads).
 */
export function useEstimateHistory() {
  const { value: entries, set, hydrated } = useLocalStorage<HistoryEntry[]>(
    HISTORY_STORAGE_KEY,
    [],
  );

  const add = useCallback(
    (result: EstimateResult) => {
      const entry: HistoryEntry = { ...result, id: makeId(), createdAt: Date.now() };
      set((prev) => [entry, ...prev].slice(0, HISTORY_MAX_ENTRIES));
      return entry;
    },
    [set],
  );

  const remove = useCallback(
    (id: string) => set((prev) => prev.filter((e) => e.id !== id)),
    [set],
  );

  const clear = useCallback(() => set([]), [set]);

  return { entries, add, remove, clear, hydrated } as const;
}
