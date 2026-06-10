import { NextResponse } from "next/server";
import { config } from "@/lib/config";

/**
 * GET /api/market/properties — proxies filter/sort query params to the Java
 * backend. Used by the interactive property explorer (client-side filtering).
 */
export async function GET(request: Request) {
  const incoming = new URL(request.url).searchParams;
  const allowed = ["bedrooms", "minPrice", "maxPrice", "minYear", "maxYear", "sort", "order"];
  const params = new URLSearchParams();
  for (const key of allowed) {
    const value = incoming.get(key);
    if (value !== null && value !== "") params.set(key, value);
  }

  try {
    const res = await fetch(`${config.javaBackendUrl}/api/market/properties?${params}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the market analysis backend" },
      { status: 502 },
    );
  }
}
