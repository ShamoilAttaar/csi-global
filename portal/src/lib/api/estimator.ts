import { API_PATHS } from "@/lib/constants";
import type {
  BatchEstimateResponse,
  EstimateInput,
  EstimateResult,
  ModelInfo,
} from "@/lib/types";
import { fetchJson } from "./client";

/** Estimate a single property's price. */
export function estimateProperty(input: EstimateInput) {
  return fetchJson<EstimateResult>(API_PATHS.estimate, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** Estimate several properties at once (comparison view). */
export function estimateBatch(properties: EstimateInput[]) {
  return fetchJson<BatchEstimateResponse>(API_PATHS.estimateBatch, {
    method: "POST",
    body: JSON.stringify({ properties }),
  });
}

/** Fetch the underlying model's coefficients and metrics. */
export function getModelInfo() {
  return fetchJson<ModelInfo>(API_PATHS.estimatorModelInfo);
}
