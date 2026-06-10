"use client";

import { useState } from "react";
import { AlertCircle, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PropertyForm } from "@/components/estimator/property-form";
import { PriceBarChart, type PriceDatum } from "@/components/charts/price-bar-chart";
import { runWhatIf } from "@/lib/api/market";
import type { EstimateInput, WhatIfResult } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function WhatIfTool() {
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: EstimateInput) {
    setIsLoading(true);
    setError(null);
    try {
      // label is ignored by the what-if schema; the rest are the 7 features.
      setResult(await runWhatIf(values));
    } catch (err) {
      setError(err instanceof Error ? err.message : "What-if failed");
    } finally {
      setIsLoading(false);
    }
  }

  const above = result ? result.differenceFromSegmentAvg >= 0 : false;
  const chartData: PriceDatum[] = result
    ? [
        { name: result.comparedSegment + " avg", price: result.segmentAvgPrice },
        { name: "This scenario", price: result.predictedPrice, highlight: true },
      ]
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>What-if scenario</CardTitle>
          <CardDescription>
            Adjust property features to see how the model values a hypothetical property, and how it
            compares to its bedroom segment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PropertyForm onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Run scenario" />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        {error && (
          <Card className="border-danger/40">
            <CardContent role="alert" className="flex items-center gap-3 py-4 text-danger">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </CardContent>
          </Card>
        )}

        {!result && !error && (
          <Card className="h-full">
            <CardContent className="flex h-full min-h-[280px] items-center justify-center text-center text-sm text-muted">
              Run a scenario to see the predicted price and how it compares to the market segment.
            </CardContent>
          </Card>
        )}

        {result && (
          <div className="flex flex-col gap-4 animate-fade-in-up">
            <Card>
              <CardContent className="flex flex-col gap-1 py-6">
                <span className="text-sm text-muted">Predicted price</span>
                <span className="text-4xl font-bold tracking-tight">
                  {formatCurrency(result.predictedPrice)}
                </span>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="primary">{formatCurrency(result.pricePerSqft, 1)} / sq ft</Badge>
                  <Badge tone={above ? "success" : "danger"}>
                    {above ? (
                      <TrendingUp className="mr-1 h-3 w-3" />
                    ) : (
                      <TrendingDown className="mr-1 h-3 w-3" />
                    )}
                    {above ? "+" : ""}
                    {formatNumber(result.percentDifference, 1)}% vs {result.comparedSegment}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {result.comparedSegment} segment average is {formatCurrency(result.segmentAvgPrice)} —
                  this scenario is {formatCurrency(Math.abs(result.differenceFromSegmentAvg))}{" "}
                  {above ? "above" : "below"} it.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Scenario vs segment average</CardTitle>
              </CardHeader>
              <CardContent>
                <PriceBarChart data={chartData} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
