"use client";

import { useEffect } from "react";
import { ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** Error boundary scoped to the estimator section (Python backend failures). */
export default function EstimatorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card className="border-danger/40">
      <CardContent role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger/15 text-danger">
          <ServerCrash className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Couldn’t load the estimator</h2>
          <p className="mt-1 max-w-md text-sm text-muted">
            The estimator service may be unavailable. Please confirm the Python backend is running
            and try again.
          </p>
        </div>
        <Button onClick={reset}>Retry</Button>
      </CardContent>
    </Card>
  );
}
