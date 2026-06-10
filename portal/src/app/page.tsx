import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PORTAL_APPS } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <section className="animate-fade-in-up">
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
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <app.icon className="h-6 w-6" />
                </span>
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
    </div>
  );
}
