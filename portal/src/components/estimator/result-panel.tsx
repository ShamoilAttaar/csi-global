"use client";

import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FEATURE_KEYS, FEATURE_META, type EstimateResult, type HistoryEntry } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { PriceBarChart, type PriceDatum } from "@/components/charts/price-bar-chart";

interface ResultPanelProps {
  result: EstimateResult;
  /** Recent history used to chart this estimate in context. */
  history: HistoryEntry[];
}

export function ResultPanel({ result, history }: ResultPanelProps) {
  // The current estimate is already the newest entry in `history` (it's saved
  // on submit), so chart straight from history — taking the 6 most recent and
  // highlighting the newest — to avoid double-counting this estimate.
  const recent = history.slice(0, 6).reverse();
  const chartData: PriceDatum[] =
    recent.length > 0
      ? recent.map((h, i) => ({
          name: h.label || new Date(h.createdAt).toLocaleDateString(),
          price: h.estimated_price,
          highlight: i === recent.length - 1,
        }))
      : // Fallback if history hasn't committed yet: just this estimate.
        [{ name: result.label || "This estimate", price: result.estimated_price, highlight: true }];

  return (
    <div className="flex flex-col gap-6 animate-fade-in-up">
      <Card>
        <CardContent className="flex flex-col gap-1 py-6">
          <span className="text-sm text-muted">Estimated value</span>
          <span className="text-4xl font-bold tracking-tight">
            {formatCurrency(result.estimated_price)}
          </span>
          <span className="mt-1 inline-flex items-center gap-2 text-sm text-muted">
            <Badge tone="primary">
              <TrendingUp className="mr-1 h-3 w-3" />
              {formatCurrency(result.price_per_sqft, 1)} / sq ft
            </Badge>
            {result.label && <span>· {result.label}</span>}
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estimate in context</CardTitle>
        </CardHeader>
        <CardContent>
          <PriceBarChart data={chartData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Property details</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <THead>
              <TR>
                <TH>Feature</TH>
                <TH className="text-right">Value</TH>
              </TR>
            </THead>
            <TBody>
              {FEATURE_KEYS.map((key) => (
                <TR key={key}>
                  <TD>{FEATURE_META[key].label}</TD>
                  <TD className="text-right tabular-nums">
                    {formatNumber(result.features[key], 2)}
                    {FEATURE_META[key].unit ? ` ${FEATURE_META[key].unit}` : ""}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
