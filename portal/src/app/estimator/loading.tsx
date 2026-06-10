import { Skeleton } from "@/components/ui/spinner";

/** Loading boundary for the estimator section. */
export default function EstimatorLoading() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Skeleton className="h-[460px] w-full" />
      <Skeleton className="h-[460px] w-full" />
    </div>
  );
}
