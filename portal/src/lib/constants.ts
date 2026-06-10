/**
 * Central app constants: routes, brand strings, navigation, portal app
 * definitions and health-check targets. Components import from here instead of
 * hardcoding data inline, so content/labels live in one place.
 */
import {
  Home,
  Calculator,
  BarChart3,
  type LucideIcon,
} from "lucide-react";
import { config } from "@/lib/config";

/** All route paths in one place — avoids stringly-typed hrefs scattered around. */
export const ROUTES = {
  home: "/",
  estimator: "/estimator",
  estimatorHistory: "/estimator/history",
  estimatorCompare: "/estimator/compare",
  market: "/market",
  marketWhatIf: "/market/what-if",
} as const;

/** Internal Next.js Route Handler paths the client fetches from. */
export const API_PATHS = {
  estimate: "/api/estimator/estimate",
  estimateBatch: "/api/estimator/estimate/batch",
  estimatorModelInfo: "/api/estimator/model-info",
  marketStats: "/api/market/stats",
  marketProperties: "/api/market/properties",
  marketWhatIf: "/api/market/what-if",
} as const;

/** localStorage key for the estimate history feature. */
export const HISTORY_STORAGE_KEY = "estimator.history.v1";
export const HISTORY_MAX_ENTRIES = 50;

export const BRAND = {
  name: "Property Portal",
  tagline: "ML-powered housing analytics",
  footer: "Property Portal · ML-powered housing analytics",
} as const;

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.home, label: "Home", icon: Home, exact: true },
  { href: ROUTES.estimator, label: "Property Estimator", icon: Calculator },
  { href: ROUTES.market, label: "Market Analysis", icon: BarChart3 },
];

export interface PortalApp {
  href: string;
  icon: LucideIcon;
  title: string;
  backend: string;
  description: string;
}

export const PORTAL_APPS: PortalApp[] = [
  {
    href: ROUTES.estimator,
    icon: Calculator,
    title: "Property Value Estimator",
    backend: "Python · FastAPI",
    description:
      "Enter property details to predict a price. Compare multiple properties, visualise results, and keep a history of your estimates.",
  },
  {
    href: ROUTES.market,
    icon: BarChart3,
    title: "Property Market Analysis",
    backend: "Java · Spring Boot",
    description:
      "Explore aggregate market statistics, filter by segment, run what-if scenarios against the model, and export reports as CSV or PDF.",
  },
];

export interface HealthCheck {
  name: string;
  url: string;
}

export const HEALTH_CHECKS: HealthCheck[] = [
  { name: "ML API (Python)", url: `${config.mlApiUrl}/health` },
  { name: "Estimator backend (Python)", url: `${config.pythonBackendUrl}/health` },
  { name: "Market backend (Java)", url: `${config.javaBackendUrl}/api/health` },
];

/** Default request timeout (ms) for server-side health probes. */
export const HEALTH_TIMEOUT_MS = 2000;
