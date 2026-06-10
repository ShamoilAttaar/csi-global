"""Tests for the Property Value Estimator backend, mocking the ML API."""

import httpx
import respx
from fastapi.testclient import TestClient

from app.main import app
from app.ml_client import ML_API_URL

client = TestClient(app)

SAMPLE = {
    "square_footage": 1550,
    "bedrooms": 3,
    "bathrooms": 2,
    "year_built": 1997,
    "lot_size": 6800,
    "distance_to_city_center": 4.1,
    "school_rating": 7.6,
}


@respx.mock
def test_estimate_single():
    respx.post(f"{ML_API_URL}/predict").mock(
        return_value=httpx.Response(
            200,
            json={"predictions": [{"predicted_price": 250000.0, "features": SAMPLE}], "count": 1},
        )
    )
    resp = client.post("/estimate", json={**SAMPLE, "label": "My house"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["estimated_price"] == 250000.0
    assert body["label"] == "My house"
    # price_per_sqft = 250000 / 1550
    assert round(body["price_per_sqft"], 2) == round(250000.0 / 1550, 2)


@respx.mock
def test_estimate_batch():
    respx.post(f"{ML_API_URL}/predict").mock(
        return_value=httpx.Response(
            200,
            json={
                "predictions": [
                    {"predicted_price": 250000.0, "features": SAMPLE},
                    {"predicted_price": 300000.0, "features": SAMPLE},
                ],
                "count": 2,
            },
        )
    )
    resp = client.post(
        "/estimate/batch",
        json={"properties": [{**SAMPLE, "label": "A"}, {**SAMPLE, "label": "B"}]},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["count"] == 2
    assert body["results"][1]["estimated_price"] == 300000.0


def test_validation_error():
    resp = client.post("/estimate", json={**SAMPLE, "school_rating": 99})
    assert resp.status_code == 422


@respx.mock
def test_ml_api_down_returns_502():
    respx.post(f"{ML_API_URL}/predict").mock(side_effect=httpx.ConnectError("boom"))
    resp = client.post("/estimate", json=SAMPLE)
    assert resp.status_code == 502
