"use client";

import { useCallback, useState } from "react";
import { estimateProperty } from "@/lib/api/estimator";
import type { EstimateInput, EstimateResult } from "@/lib/types";

/** Encapsulates the estimate request lifecycle: loading / data / error. */
export function useEstimate() {
  const [data, setData] = useState<EstimateResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (input: EstimateInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await estimateProperty(input);
      setData(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Estimate failed";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, isLoading, error, run, reset } as const;
}
