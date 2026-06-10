"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

export interface PriceDatum {
  name: string;
  price: number;
  /** When true, this bar is rendered in the primary colour (e.g. latest/selected). */
  highlight?: boolean;
}

/**
 * Horizontal-friendly bar chart of property prices. Uses CSS variables so the
 * chart follows the design-system theme (incl. dark mode).
 */
export function PriceBarChart({ data, height = 280 }: { data: PriceDatum[]; height?: number }) {
  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted">No data to chart yet.</p>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
        <XAxis
          dataKey="name"
          tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          tickLine={false}
          axisLine={{ stroke: "var(--color-border)" }}
        />
        <YAxis
          tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
          tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          tickLine={false}
          axisLine={false}
          width={56}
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
          formatter={(value) => [formatCurrency(Number(value)), "Estimated price"]}
        />
        <Bar dataKey="price" radius={[6, 6, 0, 0]} maxBarSize={64}>
          {data.map((d, i) => (
            <Cell
              key={i}
              fill={d.highlight ? "var(--color-primary)" : "var(--color-accent)"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
