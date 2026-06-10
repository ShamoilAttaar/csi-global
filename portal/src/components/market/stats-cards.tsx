import { Card, CardContent } from "@/components/ui/card";
import type { MarketStats } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/utils";

/** Presentational KPI cards summarising the market. Server-renderable. */
export function StatsCards({ stats }: { stats: MarketStats }) {
  const items = [
    { label: "Properties", value: formatNumber(stats.count) },
    { label: "Average price", value: formatCurrency(stats.avgPrice) },
    { label: "Median price", value: formatCurrency(stats.medianPrice) },
    { label: "Avg $/sq ft", value: formatCurrency(stats.avgPricePerSqft, 1) },
    { label: "Price range", value: `${formatCurrency(stats.minPrice)} – ${formatCurrency(stats.maxPrice)}` },
    { label: "Avg size", value: `${formatNumber(stats.avgSquareFootage)} sq ft` },
    { label: "Avg year built", value: formatNumber(stats.avgYearBuilt) },
    { label: "Avg school rating", value: `${formatNumber(stats.avgSchoolRating, 1)} / 10` },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="py-4">
            <p className="text-xs uppercase tracking-wide text-muted">{item.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
