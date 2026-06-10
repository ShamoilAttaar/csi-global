import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCards } from "@/components/market/stats-cards";
import { SegmentChart } from "@/components/charts/segment-chart";
import { DistributionChart } from "@/components/charts/distribution-chart";
import { PropertyExplorer } from "@/components/market/property-explorer";
import {
  getDistribution,
  getInitialProperties,
  getMarketStats,
  getSegments,
} from "@/lib/api/market-server";

export const metadata: Metadata = {
  title: "Dashboard · Property Market Analysis",
};

// Always render fresh from the Java backend (which caches internally).
export const dynamic = "force-dynamic";

/**
 * Market dashboard — a React Server Component that loads all initial data on
 * the server (stats, segments, distribution, properties) and streams the
 * rendered dashboard. Interactive pieces (explorer) hydrate on the client.
 */
export default async function MarketDashboardPage() {
  const [stats, segments, distribution, properties] = await Promise.all([
    getMarketStats(),
    getSegments(),
    getDistribution(8),
    getInitialProperties(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <StatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Average price by segment</CardTitle>
          </CardHeader>
          <CardContent>
            <SegmentChart data={segments} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Price distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <DistributionChart data={distribution} />
          </CardContent>
        </Card>
      </div>

      <PropertyExplorer initial={properties} />
    </div>
  );
}
