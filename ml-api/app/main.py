"""Housing Price Prediction Model API.

FastAPI application exposing:
  - POST /predict      single or batch price predictions
  - GET  /model-info   model coefficients and performance metrics
  - GET  /health       simple health check

Interactive docs are served at /docs (Swagger UI) and /redoc.
"""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .model import model_service
from .schemas import (
    BatchPredictRequest,
    CoefficientInfo,
    HealthResponse,
    HouseFeatures,
    ModelInfoResponse,
    PerformanceMetrics,
    PredictResponse,
    PredictionResult,
)

API_VERSION = "1.0.0"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load (or bootstrap-train) the model once at startup.
    model_service.load()
    yield


app = FastAPI(
    title="Housing Price Prediction API",
    description=(
        "Predicts housing prices from property features using a scikit-learn "
        "linear regression model. Supports single and batch predictions, and "
        "exposes model coefficients and performance metrics."
    ),
    version=API_VERSION,
    lifespan=lifespan,
)

# Allow the Next.js portal and backend services to call this API directly.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse, tags=["system"])
def health() -> HealthResponse:
    """Simple health check: reports liveness and whether the model is loaded."""
    return HealthResponse(
        status="ok",
        model_loaded=model_service.is_loaded,
        version=API_VERSION,
    )


@app.get("/model-info", response_model=ModelInfoResponse, tags=["model"])
def model_info() -> ModelInfoResponse:
    """Return model coefficients (in original feature units) and performance metrics."""
    if not model_service.is_loaded:
        raise HTTPException(status_code=503, detail="Model is not loaded")
    meta = model_service.metadata
    return ModelInfoResponse(
        model_type=meta["model_type"],
        feature_names=meta["feature_names"],
        coefficients=[
            CoefficientInfo(feature=name, coefficient=value)
            for name, value in meta["coefficients"].items()
        ],
        intercept=meta["intercept"],
        performance=PerformanceMetrics(**meta["performance"]),
        training_samples=meta["training_samples"],
        test_samples=meta["test_samples"],
        trained_at=meta["trained_at"],
    )


@app.post("/predict", response_model=PredictResponse, tags=["model"])
def predict(request: BatchPredictRequest) -> PredictResponse:
    """Predict prices for one or more houses.

    Accepts a batch (`houses` array). For a single prediction simply pass an
    array with one element. Use `/predict/single` for a flat single-object body.
    """
    if not model_service.is_loaded:
        raise HTTPException(status_code=503, detail="Model is not loaded")
    prices = model_service.predict(request.houses)
    results = [
        PredictionResult(predicted_price=price, features=house)
        for price, house in zip(prices, request.houses)
    ]
    return PredictResponse(predictions=results, count=len(results))


@app.post("/predict/single", response_model=PredictionResult, tags=["model"])
def predict_single(house: HouseFeatures) -> PredictionResult:
    """Predict the price for a single house from a flat feature object."""
    if not model_service.is_loaded:
        raise HTTPException(status_code=503, detail="Model is not loaded")
    price = model_service.predict([house])[0]
    return PredictionResult(predicted_price=price, features=house)


@app.get("/", include_in_schema=False)
def root() -> dict:
    return {
        "name": "Housing Price Prediction API",
        "version": API_VERSION,
        "docs": "/docs",
        "endpoints": ["/predict", "/predict/single", "/model-info", "/health"],
    }
