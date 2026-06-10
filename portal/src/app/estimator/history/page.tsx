import type { Metadata } from "next";
import { HistoryClient } from "@/components/estimator/history-client";

export const metadata: Metadata = {
  title: "History · Property Value Estimator",
};

export default function HistoryPage() {
  return <HistoryClient />;
}
