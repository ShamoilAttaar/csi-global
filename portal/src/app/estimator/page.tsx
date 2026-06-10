import type { Metadata } from "next";
import { EstimatorClient } from "@/components/estimator/estimator-client";

export const metadata: Metadata = {
  title: "Estimate · Property Value Estimator",
};

export default function EstimatePage() {
  return <EstimatorClient />;
}
