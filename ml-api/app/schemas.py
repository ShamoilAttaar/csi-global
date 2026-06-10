"""Pydantic request/response models for the Housing Price Prediction API."""

from __future__ import annotations

from typing import List

from pydantic import BaseModel, Field, ConfigDict


class HouseFeatures(BaseModel):
    """Input features for a single house.

    Field names match the columns in the training dataset.
    """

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

    square_footage: float = Field(..., gt=0, le=100_000, description="Interior area in square feet")
    bedrooms: int = Field(..., ge=0, le=20, description="Number of bedrooms")
    bathrooms: float = Field(..., ge=0, le=20, description="Number of bathrooms (halves allowed)")
    year_built: int = Field(..., ge=1800, le=2100, description="Year the house was built")
    lot_size: float = Field(..., gt=0, le=1_000_000, description="Lot size in square feet")
    distance_to_city_center: float = Field(
        ..., ge=0, le=500, description="Distance to the city center in miles"
    )
    school_rating: float = Field(..., ge=0, le=10, description="School rating on a 0-10 scale")


class BatchPredictRequest(BaseModel):
    """Request body for batch predictions."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "houses": [
                    {
                        "square_footage": 1550,
                        "bedrooms": 3,
                        "bathrooms": 2,
                        "year_built": 1997,
                        "lot_size": 6800,
                        "distance_to_city_center": 4.1,
                        "school_rating": 7.6,
                    },
                    {
                        "square_footage": 2200,
                        "bedrooms": 4,
                        "bathrooms": 2.5,
                        "year_built": 2008,
                        "lot_size": 9600,
                        "distance_to_city_center": 7.0,
                        "school_rating": 8.8,
                    },
                ]
            }
        }
    )

    houses: List[HouseFeatures] = Field(..., min_length=1, max_length=1000)


class PredictionResult(BaseModel):
    """A single prediction together with the features it was computed from."""

    predicted_price: float = Field(..., description="Predicted house price")
    features: HouseFeatures


class PredictResponse(BaseModel):
    """Response returned by the /predict endpoint (single or batch)."""

    predictions: List[PredictionResult]
    count: int


class CoefficientInfo(BaseModel):
    feature: str
    coefficient: float


class PerformanceMetrics(BaseModel):
    r2: float = Field(..., description="Coefficient of determination on the held-out test split")
    rmse: float = Field(..., description="Root mean squared error on the held-out test split")
    mae: float = Field(..., description="Mean absolute error on the held-out test split")
    cv_r2_mean: float = Field(..., description="Mean R2 across cross-validation folds")
    cv_r2_std: float = Field(..., description="Std of R2 across cross-validation folds")


class ModelInfoResponse(BaseModel):
    model_type: str
    feature_names: List[str]
    coefficients: List[CoefficientInfo]
    intercept: float
    performance: PerformanceMetrics
    training_samples: int
    test_samples: int
    trained_at: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str
