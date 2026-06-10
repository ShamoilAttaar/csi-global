"""Train the housing price regression model and persist it to disk.

Run as a module:  python -m app.train
or directly:      python app/train.py

The script trains a scikit-learn pipeline (StandardScaler + LinearRegression),
evaluates it on a held-out test split and with cross-validation, and stores the
fitted pipeline plus metadata as a single joblib artifact that the API loads at
startup.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

FEATURE_NAMES = [
    "square_footage",
    "bedrooms",
    "bathrooms",
    "year_built",
    "lot_size",
    "distance_to_city_center",
    "school_rating",
]
TARGET = "price"

# Paths are resolved relative to the ml-api project root so the script works
# whether invoked from the repo root or from inside the container.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = PROJECT_ROOT / "data" / "house_price_dataset.csv"
MODEL_PATH = PROJECT_ROOT / "models" / "model.joblib"
RANDOM_STATE = 42


def load_data(path: Path = DATA_PATH) -> pd.DataFrame:
    df = pd.read_csv(path)
    missing = set(FEATURE_NAMES + [TARGET]) - set(df.columns)
    if missing:
        raise ValueError(f"Dataset is missing expected columns: {sorted(missing)}")
    return df


def build_pipeline() -> Pipeline:
    """StandardScaler keeps coefficients comparable across feature scales,
    while LinearRegression gives interpretable coefficients and metrics."""
    return Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("regressor", LinearRegression()),
        ]
    )


def train(data_path: Path = DATA_PATH, model_path: Path = MODEL_PATH) -> dict:
    df = load_data(data_path)
    X = df[FEATURE_NAMES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE
    )

    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
    mae = float(mean_absolute_error(y_test, y_pred))
    r2 = float(r2_score(y_test, y_pred))

    cv_scores = cross_val_score(build_pipeline(), X, y, cv=5, scoring="r2")

    # Recover coefficients in the ORIGINAL feature space so they are
    # directly interpretable ("price change per unit of feature").
    scaler: StandardScaler = pipeline.named_steps["scaler"]
    regressor: LinearRegression = pipeline.named_steps["regressor"]
    scaled_coefs = regressor.coef_
    original_coefs = scaled_coefs / scaler.scale_
    original_intercept = float(
        regressor.intercept_ - np.sum(scaled_coefs * scaler.mean_ / scaler.scale_)
    )

    metadata = {
        "model_type": "LinearRegression (StandardScaler pipeline)",
        "feature_names": FEATURE_NAMES,
        "coefficients": {
            name: float(coef) for name, coef in zip(FEATURE_NAMES, original_coefs)
        },
        "intercept": original_intercept,
        "performance": {
            "r2": round(r2, 4),
            "rmse": round(rmse, 2),
            "mae": round(mae, 2),
            "cv_r2_mean": round(float(cv_scores.mean()), 4),
            "cv_r2_std": round(float(cv_scores.std()), 4),
        },
        "training_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }

    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"pipeline": pipeline, "metadata": metadata}, model_path)
    return metadata


if __name__ == "__main__":
    meta = train()
    print(f"Model trained and saved to {MODEL_PATH}")
    print(json.dumps(meta, indent=2))
