import { NextResponse } from "next/server";
import { config } from "@/lib/config";

/** GET /api/estimator/model-info — proxies model coefficients & metrics. */
export async function GET() {
  try {
    const res = await fetch(`${config.pythonBackendUrl}/model-info`, {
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
