import { NextResponse } from "next/server";
import { z } from "zod";
import { estimateInputSchema } from "@/lib/types";
import { config } from "@/lib/config";

const batchSchema = z.object({
  properties: z.array(estimateInputSchema).min(1).max(200),
});

/**
 * POST /api/estimator/estimate/batch
 * Used by the comparison view to estimate several properties at once.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = batchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  try {
    const res = await fetch(`${config.pythonBackendUrl}/estimate/batch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data.detail ?? "Estimator backend error" },
        { status: res.status },
      );
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Could not reach the estimator backend" },
      { status: 502 },
    );
  }
}
