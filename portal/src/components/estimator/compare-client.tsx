"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GitCompareArrows } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/spinner";
import { PriceBarChart, type PriceDatum } from "@/components/charts/price-bar-chart";
import { useEstimateHistory } from "@/hooks/use-estimate-history";
import { FEATURE_KEYS, FEATURE_META } from "@/lib/types";
import { ROUTES } from "@/lib/constants";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";

export function CompareClient() {
  const { entries, hydrated } = useEstimateHistory();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Default-select the most recent few once history hydrates.
  const initial = useMemo(() => entries.slice(0, 3).map((e) => e.id), [entries]);
  const effectiveSelected = selected.size > 0 ? selected : new Set(initial);

  const chosen = entries.filter((e) => effectiveSelected.has(e.id));

  if (!hydrated) return <Skeleton className="h-80 w-full" />;

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center text-muted">
          <GitCompareArrows className="h-8 w-8" />
          <p className="text-sm">Estimate a few properties first, then compare them here.</p>
          <Link href={ROUTES.estimator} className="text-sm font-medium text-primary">
            Go to estimator →
          </Link>
        </CardContent>
      </Card>
    );
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev.size > 0 ? prev : initial);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Plain, factual markers — only meaningful when comparing 2+ properties.
  const showMarkers = chosen.length >= 2;
  const lowestPrice = showMarkers ? Math.min(...chosen.map((c) => c.estimated_price)) : null;
  const lowestPpsf = showMarkers ? Math.min(...chosen.map((c) => c.price_per_sqft)) : null;

  const chartData: PriceDatum[] = chosen.map((c) => ({
    name: c.label || new Date(c.createdAt).toLocaleDateString(),
    price: c.estimated_price,
  }));

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Select properties to compare</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {entries.map((e) => {
            const on = effectiveSelected.has(e.id);
            return (
              <button
                key={e.id}
                onClick={() => toggle(e.id)}
                aria-pressed={on}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  on
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted hover:text-foreground",
                )}
              >
                {e.label || "Untitled"} · {formatCurrency(e.estimated_price)}
              </button>
            );
          })}
        </CardContent>
      </Card>

      {chosen.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Price comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <PriceBarChart data={chartData} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Side-by-side details</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <THead>
                  <TR>
                    <TH>Metric</TH>
                    {chosen.map((c) => (
                      <TH key={c.id} className="text-right">
                        {c.label || "Untitled"}
                      </TH>
                    ))}
                  </TR>
                </THead>
                <TBody>
                  <TR>
                    <TD className="font-medium">Estimated price</TD>
                    {chosen.map((c) => (
                      <TD key={c.id} className="text-right font-semibold tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1.5">
                          {formatCurrency(c.estimated_price)}
                          {c.estimated_price === lowestPrice && (
                            <Badge tone="neutral">Lowest</Badge>
                          )}
                        </span>
                      </TD>
                    ))}
                  </TR>
                  <TR>
                    <TD className="font-medium">Price / sq ft</TD>
                    {chosen.map((c) => (
                      <TD key={c.id} className="text-right tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1.5">
                          {formatCurrency(c.price_per_sqft, 1)}
                          {c.price_per_sqft === lowestPpsf && (
                            <Badge tone="neutral">Lowest</Badge>
                          )}
                        </span>
                      </TD>
                    ))}
                  </TR>
                  {FEATURE_KEYS.map((key) => (
                    <TR key={key}>
                      <TD className="font-medium">{FEATURE_META[key].label}</TD>
                      {chosen.map((c) => (
                        <TD key={c.id} className="text-right tabular-nums">
                          {formatNumber(c.features[key], 2)}
                          {FEATURE_META[key].unit ? ` ${FEATURE_META[key].unit}` : ""}
                        </TD>
                      ))}
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
