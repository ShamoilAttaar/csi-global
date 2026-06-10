import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HEALTH_CHECKS, HEALTH_TIMEOUT_MS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "System Status · Property Portal",
};

// Always probe fresh on each request.
export const dynamic = "force-dynamic";

/** Server Component: probes each backend's health endpoint on the server. */
async function getServiceHealth() {
  return Promise.all(
    HEALTH_CHECKS.map(async (c) => {
      try {
        const res = await fetch(c.url, {
          cache: "no-store",
          signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
        });
        return { ...c, ok: res.ok };
      } catch {
        return { ...c, ok: false };
      }
    }),
  );
}

export default async function StatusPage() {
  const health = await getServiceHealth();
  const allOk = health.every((s) => s.ok);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">System status</h1>
        <p className="mt-1 text-sm text-muted">
          Live health of the services powering the portal.
        </p>
      </header>

      <Card>
        <CardContent className="flex items-center justify-between py-4">
          <span className="font-medium">Overall</span>
          <Badge tone={allOk ? "success" : "danger"}>
            {allOk ? "● All systems operational" : "● Degraded"}
          </Badge>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-3 py-4">
          {health.map((s) => (
            <div key={s.name} className="flex items-center justify-between text-sm">
              <span>{s.name}</span>
              <Badge tone={s.ok ? "success" : "danger"}>
                {s.ok ? "● Online" : "● Offline"}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
