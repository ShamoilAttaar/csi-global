import "server-only";
import { config } from "@/lib/config";
import type { MarketStats, PriceBucket, PropertyRow, SegmentStats } from "@/lib/types";

/**
 * Server-only fetchers used by the market dashboard React Server Component for
 * initial data loading. These hit the Java backend directly (no Route Handler
 * round-trip) and rely on Caffeine caching on the backend for performance.
 */

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${config.javaBackendUrl}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Market backend error (${res.status}) for ${path}`);
  return res.json() as Promise<T>;
}

export function getMarketStats() {
  return getJson<MarketStats>("/api/market/stats");
}

export function getSegments() {
  return getJson<SegmentStats[]>("/api/market/segments");
}

export function getDistribution(buckets = 8) {
  return getJson<PriceBucket[]>(`/api/market/distribution?buckets=${buckets}`);
}

/** Initial property listing for the explorer's first paint (sorted by price). */
export function getInitialProperties() {
  return getJson<PropertyRow[]>("/api/market/properties?sort=price&order=desc");
}
