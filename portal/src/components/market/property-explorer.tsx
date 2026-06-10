"use client";

import { useState } from "react";
import { ArrowUpDown, Download, FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useProperties } from "@/hooks/use-properties";
import type { PropertyFilters } from "@/lib/api/market";
import type { PropertyRow } from "@/lib/types";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { exportToCsv, exportToPdf, type ExportColumn } from "@/lib/export";

type SortField = NonNullable<PropertyFilters["sort"]>;

const COLUMNS: { key: SortField; label: string; render: (p: PropertyRow) => string }[] = [
  { key: "bedrooms", label: "Beds", render: (p) => String(p.bedrooms) },
  { key: "squareFootage", label: "Sq ft", render: (p) => formatNumber(p.squareFootage) },
  { key: "yearBuilt", label: "Year", render: (p) => String(p.yearBuilt) },
  { key: "schoolRating", label: "School", render: (p) => formatNumber(p.schoolRating, 1) },
  { key: "pricePerSqft", label: "$/sq ft", render: (p) => formatCurrency(p.price / p.squareFootage, 1) },
  { key: "price", label: "Price", render: (p) => formatCurrency(p.price) },
];

const EXPORT_COLUMNS: ExportColumn<PropertyRow>[] = [
  { header: "ID", accessor: (p) => p.id },
  { header: "Bedrooms", accessor: (p) => p.bedrooms },
  { header: "Bathrooms", accessor: (p) => p.bathrooms },
  { header: "Square Footage", accessor: (p) => p.squareFootage },
  { header: "Year Built", accessor: (p) => p.yearBuilt },
  { header: "Lot Size", accessor: (p) => p.lotSize },
  { header: "Distance to City (mi)", accessor: (p) => p.distanceToCityCenter },
  { header: "School Rating", accessor: (p) => p.schoolRating },
  { header: "Price", accessor: (p) => p.price },
];

export function PropertyExplorer({ initial }: { initial: PropertyRow[] }) {
  const [bedrooms, setBedrooms] = useState<string>("");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sort, setSort] = useState<SortField>("price");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const filters: PropertyFilters = {
    bedrooms: bedrooms ? Number(bedrooms) : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sort,
    order,
  };
  const { data, isLoading, error } = useProperties(filters, initial);

  function toggleSort(field: SortField) {
    if (sort === field) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setOrder("desc");
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <CardTitle>Property explorer</CardTitle>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportToCsv("properties.csv", EXPORT_COLUMNS, data)}
            disabled={data.length === 0}
          >
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportToPdf("properties.pdf", "Property Market — Filtered Properties", EXPORT_COLUMNS, data)
            }
            disabled={data.length === 0}
          >
            <FileText className="h-4 w-4" /> PDF
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {/* Filters */}
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Bedrooms" htmlFor="filter-bedrooms">
            <select
              id="filter-bedrooms"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm focus:border-primary focus:bg-surface"
            >
              <option value="">Any</option>
              {[2, 3, 4].map((b) => (
                <option key={b} value={b}>
                  {b} bedrooms
                </option>
              ))}
            </select>
          </Field>
          <Field label="Min price" htmlFor="filter-min">
            <Input
              id="filter-min"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 200000"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </Field>
          <Field label="Max price" htmlFor="filter-max">
            <Input
              id="filter-max"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 400000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </Field>
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="relative">
          {isLoading && (
            <div className="absolute right-2 top-2 text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          )}
          <Table>
            <THead>
              <TR>
                {COLUMNS.map((col) => (
                  <TH key={col.key} className={col.key === "price" ? "text-right" : "text-right"}>
                    <button
                      onClick={() => toggleSort(col.key)}
                      className={cn(
                        "inline-flex items-center gap-1 hover:text-foreground",
                        sort === col.key && "text-primary",
                      )}
                      aria-label={`Sort by ${col.label}`}
                    >
                      {col.label}
                      <ArrowUpDown className="h-3 w-3" />
                      {sort === col.key && <span className="sr-only">{order}</span>}
                    </button>
                  </TH>
                ))}
              </TR>
            </THead>
            <TBody>
              {data.map((p) => (
                <TR key={p.id}>
                  {COLUMNS.map((col) => (
                    <TD key={col.key} className="text-right tabular-nums">
                      {col.render(p)}
                    </TD>
                  ))}
                </TR>
              ))}
              {data.length === 0 && !isLoading && (
                <TR>
                  <TD className="py-8 text-center text-muted" colSpan={COLUMNS.length}>
                    No properties match these filters.
                  </TD>
                </TR>
              )}
            </TBody>
          </Table>
        </div>
        <p className="text-xs text-muted">{data.length} properties</p>
      </CardContent>
    </Card>
  );
}
