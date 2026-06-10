import type { Metadata } from "next";
import { WhatIfTool } from "@/components/market/what-if-tool";

export const metadata: Metadata = {
  title: "What-if Analysis · Property Market Analysis",
};

export default function WhatIfPage() {
  return <WhatIfTool />;
}
