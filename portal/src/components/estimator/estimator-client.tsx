"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PropertyForm } from "./property-form";
import { ResultPanel } from "./result-panel";
import { useEstimate } from "@/hooks/use-estimate";
import { useEstimateHistory } from "@/hooks/use-estimate-history";
import type { EstimateInput } from "@/lib/types";

/** Client orchestrator for the estimate page: form -> API -> result + history. */
export function EstimatorClient() {
  const { data, isLoading, error, run } = useEstimate();
  const { entries, add } = useEstimateHistory();
  const [saved, setSaved] = useState(false);

  async function handleSubmit(values: EstimateInput) {
    setSaved(false);
    try {
      const result = await run(values);
      add(result); // persist to history
      setSaved(true);
    } catch {
      /* error surfaced via `error` state */
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Property details</CardTitle>
          <CardDescription>
            Enter the property’s features to estimate its market value. Estimates are saved to
            your history automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PropertyForm onSubmit={handleSubmit} isLoading={isLoading} />
        </CardContent>
      </Card>

      <div>
        {error && (
          <Card className="border-danger/40">
            <CardContent role="alert" className="flex items-center gap-3 py-4 text-danger">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </CardContent>
          </Card>
        )}

        {!data && !error && (
          <Card className="h-full">
            <CardContent className="flex h-full min-h-[280px] flex-col items-center justify-center gap-2 text-center text-muted">
              <p className="text-sm">
                Your estimate will appear here, with a chart and a breakdown of the property
                details.
              </p>
            </CardContent>
          </Card>
        )}

        {data && (
          <>
            {saved && (
              <p className="mb-3 inline-flex items-center gap-1.5 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" /> Saved to history
              </p>
            )}
            <ResultPanel result={data} history={entries} />
          </>
        )}
      </div>
    </div>
  );
}
