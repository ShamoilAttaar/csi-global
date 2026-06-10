"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SegmentStats } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

/** Average price (and $/sqft) by bedroom segment. */
export function SegmentChart({ data }: { data: SegmentStats[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis
          dataKey="segment"
          tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          tickLine={false}
          axisLine={{ stroke: "var(--color-border)" }}
        />
        <YAxis
          yAxisId="price"
          tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
          tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          tickLine={false}
          axisLine={false}
          width={56}
        />
        <YAxis
          yAxisId="ppsf"
          orientation="right"
          tickFormatter={(v) => `$${v}`}
          tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          tickLine={false}
          axisLine={false}
          width={48}
        />
        <Tooltip
          cursor={{ fill: "var(--color-input)" }}
          contentStyle={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 12,
            color: "var(--color-foreground)",
            fontSize: 13,
          }}
          labelStyle={{ color: "var(--color-foreground)" }}
          itemStyle={{ color: "var(--color-foreground)" }}
          formatter={(value, name) => [formatCurrency(Number(value)), String(name)]}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar
          yAxisId="price"
          dataKey="avgPrice"
          name="Avg price"
          fill="var(--color-primary)"
          radius={[6, 6, 0, 0]}
          maxBarSize={56}
        />
        <Bar
          yAxisId="ppsf"
          dataKey="avgPricePerSqft"
          name="Avg $/sq ft"
          fill="var(--color-accent)"
          radius={[6, 6, 0, 0]}
          maxBarSize={56}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
