import { NextResponse } from "next/server";
import { houseFeaturesSchema } from "@/lib/types";
import { config } from "@/lib/config";

/**
 * POST /api/market/what-if
 * Validates the snake_case feature payload (shared schema), maps it to the
 * Java backend's camelCase contract, and proxies the what-if request.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = houseFeaturesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const f = parsed.data;
  const javaPayload = {
    squareFootage: f.square_footage,
    bedrooms: f.bedrooms,
    bathrooms: f.bathrooms,
    yearBuilt: f.year_built,
    lotSize: f.lot_size,
    distanceToCityCenter: f.distance_to_city_center,
    schoolRating: f.school_rating,
  };

  try {
    const res = await fetch(`${config.javaBackendUrl}/api/market/what-if`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(javaPayload),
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
