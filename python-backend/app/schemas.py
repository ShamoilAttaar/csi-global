"""Request/response models for the Property Value Estimator backend (App 1)."""

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class PropertyFeatures(BaseModel):
    """The 7 features the ML model expects. Mirrors the ml-api contract and
    enforces the same validation bounds so bad input is rejected here, close to
    the form, with clear messages."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "square_footage": 1550,
                "bedrooms": 3,
                "bathrooms": 2,
                "year_built": 1997,
                "lot_size": 6800,
                "distance_to_city_center": 4.1,
                "school_rating": 7.6,
            }
        }
    )

    square_footage: float = Field(..., gt=0, le=100_000)
    bedrooms: int = Field(..., ge=0, le=20)
    bathrooms: float = Field(..., ge=0, le=20)
    year_built: int = Field(..., ge=1800, le=2100)
    lot_size: float = Field(..., gt=0, le=1_000_000)
    distance_to_city_center: float = Field(..., ge=0, le=500)
    school_rating: float = Field(..., ge=0, le=10)


class EstimateRequest(PropertyFeatures):
    """Single-property estimate request (flat feature object)."""

    label: Optional[str] = Field(
        default=None, max_length=80, description="Optional friendly name for the property"
    )


class BatchEstimateRequest(BaseModel):
    properties: List[EstimateRequest] = Field(..., min_length=1, max_length=200)


class EstimateResult(BaseModel):
    label: Optional[str] = None
    estimated_price: float
    price_per_sqft: float
    features: PropertyFeatures


class BatchEstimateResponse(BaseModel):
    results: List[EstimateResult]
    count: int


class HealthResponse(BaseModel):
    status: str
    ml_api: str
    version: str
