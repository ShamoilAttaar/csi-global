"use client";

import Link from "next/link";
import { Trash2, History as HistoryIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import { PriceBarChart, type PriceDatum } from "@/components/charts/price-bar-chart";
import { useEstimateHistory } from "@/hooks/use-estimate-history";
import { ROUTES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

export function HistoryClient() {
  const { entries, remove, clear, hydrated } = useEstimateHistory();

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center text-muted">
          <HistoryIcon className="h-8 w-8" />
          <p className="text-sm">No estimates yet.</p>
          <Link href={ROUTES.estimator} className="text-sm font-medium text-primary">
            Make your first estimate →
          </Link>
        </CardContent>
      </Card>
    );
  }

  const chartData: PriceDatum[] = entries
    .slice(0, 10)
    .reverse()
    .map((e) => ({
      name: e.label || new Date(e.createdAt).toLocaleDateString(),
      price: e.estimated_price,
    }));

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Estimate history</CardTitle>
        </CardHeader>
        <CardContent>
          <PriceBarChart data={chartData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{entries.length} saved estimate(s)</CardTitle>
          <Button variant="ghost" size="sm" onClick={clear}>
            <Trash2 className="h-4 w-4" /> Clear all
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <THead>
              <TR>
                <TH>Label</TH>
                <TH className="text-right">Sq ft</TH>
                <TH className="text-right">Price</TH>
                <TH className="text-right">$/sq ft</TH>
                <TH>When</TH>
                <TH className="sr-only">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {entries.map((e) => (
                <TR key={e.id}>
                  <TD className="font-medium">{e.label || "Untitled"}</TD>
                  <TD className="text-right tabular-nums">{e.features.square_footage}</TD>
                  <TD className="text-right tabular-nums">{formatCurrency(e.estimated_price)}</TD>
                  <TD className="text-right tabular-nums">{formatCurrency(e.price_per_sqft)}</TD>
                  <TD className="text-muted">{new Date(e.createdAt).toLocaleString()}</TD>
                  <TD className="text-right">
                    <button
                      onClick={() => remove(e.id)}
                      aria-label={`Remove ${e.label || "estimate"}`}
                      className="rounded p-1 text-muted hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
