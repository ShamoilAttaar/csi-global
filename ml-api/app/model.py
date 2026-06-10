"""Model loading and prediction service.

Wraps the persisted joblib artifact and exposes a small, typed surface that the
FastAPI layer can depend on. The model is trained lazily on first load if no
artifact exists yet, so a fresh container is self-bootstrapping.
"""

from __future__ import annotations

import threading
from pathlib import Path
from typing import List

import pandas as pd

from . import train as train_module
from .schemas import HouseFeatures


class ModelService:
    """Holds the fitted pipeline and metadata; thread-safe for lazy loading."""

    def __init__(self, model_path: Path = train_module.MODEL_PATH) -> None:
        self._model_path = model_path
        self._pipeline = None
        self._metadata: dict | None = None
        self._lock = threading.Lock()

    @property
    def is_loaded(self) -> bool:
        return self._pipeline is not None

    def load(self) -> None:
        """Load the artifact from disk, training it first if absent."""
        import joblib

        with self._lock:
            if self._pipeline is not None:
                return
            if not self._model_path.exists():
                # Self-bootstrap: train from the bundled dataset.
                train_module.train(model_path=self._model_path)
            artifact = joblib.load(self._model_path)
            self._pipeline = artifact["pipeline"]
            self._metadata = artifact["metadata"]

    @property
    def metadata(self) -> dict:
        if self._metadata is None:
            raise RuntimeError("Model is not loaded")
        return self._metadata

    def predict(self, houses: List[HouseFeatures]) -> List[float]:
        if self._pipeline is None:
            raise RuntimeError("Model is not loaded")
        frame = pd.DataFrame(
            [h.model_dump() for h in houses],
            columns=train_module.FEATURE_NAMES,
        )
        preds = self._pipeline.predict(frame)
        # Round to whole currency units; clamp negatives that linear models can produce.
        return [round(max(0.0, float(p)), 2) for p in preds]


# Module-level singleton used by the API layer.
model_service = ModelService()
