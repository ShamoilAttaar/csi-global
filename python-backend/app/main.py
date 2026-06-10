"""Property Value Estimator backend (App 1).

A FastAPI service that:
  - validates property form submissions,
  - integrates with the Task 1 ML model container,
  - returns enriched estimate results (price + price per sqft).

The Next.js frontend talks to this service via its Route Handlers.
"""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .ml_client import MLClientError, ml_health, model_info, predict_batch
from .schemas import (
    BatchEstimateRequest,
    BatchEstimateResponse,
    EstimateRequest,
    EstimateResult,
    HealthResponse,
    PropertyFeatures,
)

API_VERSION = "1.0.0"

app = FastAPI(
    title="Property Value Estimator Backend (App 1)",
    description="Validates property details and estimates prices via the ML model.",
    version=API_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_FEATURE_KEYS = list(PropertyFeatures.model_fields.keys())


def _features_payload(item: EstimateRequest) -> dict:
    """Extract just the model features (drop the optional label)."""
    return {k: getattr(item, k) for k in _FEATURE_KEYS}


def _build_result(item: EstimateRequest, price: float) -> EstimateResult:
    price_per_sqft = round(price / item.square_footage, 2) if item.square_footage else 0.0
    return EstimateResult(
        label=item.label,
        estimated_price=price,
        price_per_sqft=price_per_sqft,
        features=PropertyFeatures(**_features_payload(item)),
    )


@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health() -> HealthResponse:
    ok = await ml_health()
    return HealthResponse(
        status="ok",
        ml_api="up" if ok else "down",
        version=API_VERSION,
    )


@app.post("/estimate", response_model=EstimateResult, tags=["estimate"])
async def estimate(request: EstimateRequest) -> EstimateResult:
    """Estimate the price of a single property."""
    try:
        prices = await predict_batch([_features_payload(request)])
    except MLClientError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    return _build_result(request, prices[0])


@app.post("/estimate/batch", response_model=BatchEstimateResponse, tags=["estimate"])
async def estimate_batch(request: BatchEstimateRequest) -> BatchEstimateResponse:
    """Estimate prices for multiple properties (used by the comparison view)."""
    try:
        prices = await predict_batch([_features_payload(p) for p in request.properties])
    except MLClientError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    results = [_build_result(item, price) for item, price in zip(request.properties, prices)]
    return BatchEstimateResponse(results=results, count=len(results))


@app.get("/model-info", tags=["model"])
async def get_model_info() -> dict:
    """Expose the underlying model's coefficients and metrics."""
    try:
        return await model_info()
    except MLClientError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.get("/", include_in_schema=False)
def root() -> dict:
    return {"name": "Property Value Estimator Backend", "docs": "/docs"}
