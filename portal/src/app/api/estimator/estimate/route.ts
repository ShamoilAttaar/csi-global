import { NextResponse } from "next/server";
import { estimateInputSchema } from "@/lib/types";
import { config } from "@/lib/config";

/**
 * POST /api/estimator/estimate
 * Validates the property payload (server-side, same zod schema as the form)
 * then proxies to the Python estimator backend. Keeps backend URLs server-only.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = estimateInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  try {
    const res = await fetch(`${config.pythonBackendUrl}/estimate`, {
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
