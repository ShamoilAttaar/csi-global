"""API tests for the Housing Price Prediction service."""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    # Using the context manager runs the app lifespan, which loads the model.
    with TestClient(app) as c:
        yield c


SAMPLE_HOUSE = {
    "square_footage": 1550,
    "bedrooms": 3,
    "bathrooms": 2,
    "year_built": 1997,
    "lot_size": 6800,
    "distance_to_city_center": 4.1,
    "school_rating": 7.6,
}


def test_health(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True


def test_model_info(client):
    resp = client.get("/model-info")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["coefficients"]) == 7
    assert "r2" in body["performance"]
    # Synthetic dataset is highly linear -> expect a strong fit.
    assert body["performance"]["r2"] > 0.9


def test_predict_single(client):
    resp = client.post("/predict/single", json=SAMPLE_HOUSE)
    assert resp.status_code == 200
    body = resp.json()
    assert body["predicted_price"] > 0
    # Sanity: a ~1550 sqft house should land in a plausible range.
    assert 150_000 < body["predicted_price"] < 350_000


def test_predict_batch(client):
    resp = client.post("/predict", json={"houses": [SAMPLE_HOUSE, SAMPLE_HOUSE]})
    assert resp.status_code == 200
    body = resp.json()
    assert body["count"] == 2
    assert len(body["predictions"]) == 2
    assert body["predictions"][0]["predicted_price"] == body["predictions"][1]["predicted_price"]


def test_predict_validation_error(client):
    bad = dict(SAMPLE_HOUSE, square_footage=-5)
    resp = client.post("/predict/single", json=bad)
    assert resp.status_code == 422


def test_empty_batch_rejected(client):
    resp = client.post("/predict", json={"houses": []})
    assert resp.status_code == 422
