import { Calculator } from "lucide-react";
import { SubNav } from "@/components/layout/sub-nav";
import { ROUTES } from "@/lib/constants";

const TABS = [
  { href: ROUTES.estimator, label: "Estimate" },
  { href: ROUTES.estimatorHistory, label: "History" },
  { href: ROUTES.estimatorCompare, label: "Compare" },
];

export default function EstimatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Calculator className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Property Value Estimator</h1>
          <p className="text-sm text-muted">Python · FastAPI backend → ML model</p>
        </div>
      </header>
      <SubNav items={TABS} />
      {children}
    </div>
  );
}
