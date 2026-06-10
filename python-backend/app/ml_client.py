"""Thin async client for the Task 1 ML API.

Centralises all HTTP communication with the model service so the rest of the
backend depends on a typed method, not raw URLs.
"""

from __future__ import annotations

import os
from typing import List

import httpx

ML_API_URL = os.environ.get("ML_API_URL", "http://localhost:8000")
_TIMEOUT = httpx.Timeout(10.0, connect=5.0)


class MLClientError(RuntimeError):
    """Raised when the ML API is unreachable or returns an error."""


async def predict_batch(houses: List[dict]) -> List[float]:
    """Call POST /predict and return predicted prices in input order."""
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.post(f"{ML_API_URL}/predict", json={"houses": houses})
            resp.raise_for_status()
            data = resp.json()
            return [p["predicted_price"] for p in data["predictions"]]
    except httpx.HTTPStatusError as exc:
        raise MLClientError(
            f"ML API returned {exc.response.status_code}: {exc.response.text}"
        ) from exc
    except httpx.HTTPError as exc:
        raise MLClientError(f"Could not reach ML API at {ML_API_URL}: {exc}") from exc


async def model_info() -> dict:
    """Proxy GET /model-info from the ML API."""
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(f"{ML_API_URL}/model-info")
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPError as exc:
        raise MLClientError(f"Could not reach ML API at {ML_API_URL}: {exc}") from exc


async def ml_health() -> bool:
    """Return True if the ML API health endpoint reports ok."""
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(3.0)) as client:
            resp = await client.get(f"{ML_API_URL}/health")
            return resp.status_code == 200 and resp.json().get("status") == "ok"
    except httpx.HTTPError:
        return False
