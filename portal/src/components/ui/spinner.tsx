import { cn } from "@/lib/utils";

export function Spinner({ className, label = "Loading" }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className="inline-flex">
      <span
        className={cn(
          "h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent",
          className,
        )}
      />
      <span className="sr-only">{label}…</span>
    </span>
  );
}

/** Skeleton block for loading placeholders. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-input", className)} aria-hidden />;
}
