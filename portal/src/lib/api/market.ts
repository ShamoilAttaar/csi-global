import { API_PATHS } from "@/lib/constants";
import type { HouseFeatures, PropertyRow, WhatIfResult } from "@/lib/types";
import { fetchJson } from "./client";

export interface PropertyFilters {
  bedrooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  sort?: string;
  order?: "asc" | "desc";
}

/** Fetch filtered/sorted properties via the Route Handler. */
export function fetchProperties(filters: PropertyFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) params.set(k, String(v));
  });
  const qs = params.toString();
  return fetchJson<PropertyRow[]>(`${API_PATHS.marketProperties}${qs ? `?${qs}` : ""}`);
}

/** Run a what-if scenario through the model (snake_case features). */
export function runWhatIf(features: HouseFeatures) {
  return fetchJson<WhatIfResult>(API_PATHS.marketWhatIf, {
    method: "POST",
    body: JSON.stringify(features),
  });
}
