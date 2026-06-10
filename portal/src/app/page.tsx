import Link from "next/link";
import { ArrowRight, Cpu } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HEALTH_CHECKS, HEALTH_TIMEOUT_MS, PORTAL_APPS } from "@/lib/constants";

/** Server Component: checks backend health on the server for the status row. */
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

export default async function HomePage() {
  const health = await getServiceHealth();

  return (
    <div className="flex flex-col gap-10">
      <section className="animate-fade-in-up">
        <Badge tone="primary" className="mb-3">
          <Cpu className="mr-1 h-3 w-3" /> Powered by scikit-learn
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Housing intelligence, two ways
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          A unified portal hosting two independent applications — each with its own backend
          technology — both talking to the same machine-learning price model.
        </p>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        {PORTAL_APPS.map((app) => (
          <Link key={app.href} href={app.href} className="group">
            <Card className="h-full transition-shadow group-hover:shadow-md">
              <CardContent className="flex h-full flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <app.icon className="h-6 w-6" />
                  </span>
                  <Badge tone="neutral">{app.backend}</Badge>
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{app.title}</h2>
                  <p className="mt-2 text-sm text-muted">{app.description}</p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Open app
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
          System status
        </h2>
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
      </section>
    </div>
  );
}
