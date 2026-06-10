import { Spinner } from "@/components/ui/spinner";

/** Layout-level loading state shown during route transitions / data loading. */
export default function Loading() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted">
      <Spinner className="h-8 w-8" />
      <p className="text-sm">Loading…</p>
    </div>
  );
}
