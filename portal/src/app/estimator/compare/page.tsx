import type { Metadata } from "next";
import { CompareClient } from "@/components/estimator/compare-client";

export const metadata: Metadata = {
  title: "Compare · Property Value Estimator",
};

export default function ComparePage() {
  return <CompareClient />;
}
