import { z } from "zod";

/**
 * The 7 property features the ML model expects. This single Zod schema is the
 * source of truth for client-side form validation AND server-side request
 * validation in the Route Handlers.
 */
// Friendly message for empty inputs: with `valueAsNumber`, an empty field
// becomes NaN, which fails this type check and surfaces "Required".
const num = () => z.number({ message: "Required" });

export const houseFeaturesSchema = z.object({
  square_footage: num().positive("Must be greater than 0").max(100_000, "Unrealistically large"),
  bedrooms: num().int("Must be a whole number").min(0, "Cannot be negative").max(20, "Too many bedrooms"),
  bathrooms: num().min(0, "Cannot be negative").max(20, "Too many bathrooms"),
  year_built: num()
    .int("Must be a whole number")
    .min(1800, "Year too early")
    .max(2100, "Year too far in the future"),
  lot_size: num().positive("Must be greater than 0").max(1_000_000, "Unrealistically large"),
  distance_to_city_center: num().min(0, "Cannot be negative").max(500, "Too far"),
  school_rating: num().min(0, "Min is 0").max(10, "Max is 10"),
});

export type HouseFeatures = z.infer<typeof houseFeaturesSchema>;

export const batchPredictSchema = z.object({
  houses: z.array(houseFeaturesSchema).min(1).max(1000),
});

/** Estimate request adds an optional human-friendly label to the features. */
export const estimateInputSchema = houseFeaturesSchema.extend({
  label: z.string().trim().max(80).optional(),
});
export type EstimateInput = z.infer<typeof estimateInputSchema>;

export interface EstimateResult {
  label: string | null;
  estimated_price: number;
  price_per_sqft: number;
  features: HouseFeatures;
}

export interface BatchEstimateResponse {
  results: EstimateResult[];
  count: number;
}

/** A stored history entry: an estimate result plus when it was made. */
export interface HistoryEntry extends EstimateResult {
  id: string;
  createdAt: number;
}

export interface CoefficientInfo {
  feature: string;
  coefficient: number;
}

export interface ModelInfo {
  model_type: string;
  feature_names: string[];
  coefficients: CoefficientInfo[];
  intercept: number;
  performance: {
    r2: number;
    rmse: number;
    mae: number;
    cv_r2_mean: number;
    cv_r2_std: number;
  };
  training_samples: number;
  test_samples: number;
  trained_at: string;
}

/* ---------- App 2: Property Market Analysis (Java backend) ---------- */

export interface MarketStats {
  count: number;
  avgPrice: number;
  medianPrice: number;
  minPrice: number;
  maxPrice: number;
  avgPricePerSqft: number;
  avgSquareFootage: number;
  avgYearBuilt: number;
  avgSchoolRating: number;
}

export interface SegmentStats {
  segment: string;
  count: number;
  avgPrice: number;
  avgPricePerSqft: number;
  avgSquareFootage: number;
}

export interface PriceBucket {
  label: string;
  rangeStart: number;
  rangeEnd: number;
  count: number;
}

export interface PropertyRow {
  id: number;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
  price: number;
}

export interface WhatIfResult {
  predictedPrice: number;
  pricePerSqft: number;
  comparedSegment: string;
  segmentAvgPrice: number;
  differenceFromSegmentAvg: number;
  percentDifference: number;
}

/** Display metadata for each feature: label, units, sensible input step. */
export const FEATURE_META: Record<
  keyof HouseFeatures,
  { label: string; unit?: string; step?: number; placeholder?: string }
> = {
  square_footage: { label: "Square Footage", unit: "sq ft", step: 10, placeholder: "1550" },
  bedrooms: { label: "Bedrooms", step: 1, placeholder: "3" },
  bathrooms: { label: "Bathrooms", step: 0.5, placeholder: "2" },
  year_built: { label: "Year Built", step: 1, placeholder: "1997" },
  lot_size: { label: "Lot Size", unit: "sq ft", step: 100, placeholder: "6800" },
  distance_to_city_center: {
    label: "Distance to City Center",
    unit: "mi",
    step: 0.1,
    placeholder: "4.1",
  },
  school_rating: { label: "School Rating", unit: "/ 10", step: 0.1, placeholder: "7.6" },
};

export const FEATURE_KEYS = Object.keys(FEATURE_META) as (keyof HouseFeatures)[];
