"use client";

import { useEffect, useState } from "react";
import { fetchProperties, type PropertyFilters } from "@/lib/api/market";
import type { PropertyRow } from "@/lib/types";

/**
 * Fetches filtered/sorted properties whenever the filters change. Initial data
 * can be passed from a Server Component to avoid a loading flash on first paint.
 */
export function useProperties(filters: PropertyFilters, initial: PropertyRow[] = []) {
  const [data, setData] = useState<PropertyRow[]>(initial);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Serialise filters so the effect only re-runs on actual value changes.
  const key = JSON.stringify(filters);

  useEffect(() => {
    let cancelled = false;
    // Data-fetching effect: toggle loading/error around an external request.
    /* eslint-disable react-hooks/set-state-in-effect */
    setIsLoading(true);
    setError(null);
    /* eslint-enable react-hooks/set-state-in-effect */
    fetchProperties(filters)
      .then((rows) => {
        if (!cancelled) setData(rows);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { data, isLoading, error } as const;
}
