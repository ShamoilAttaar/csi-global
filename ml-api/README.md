# Housing Price Prediction API (Task 1)

A FastAPI + scikit-learn service that predicts housing prices from property
features. It is containerised and ships with a model trained on the provided
dataset.

## Features / model

The model is a `StandardScaler` + `LinearRegression` pipeline trained on
`data/house_price_dataset.csv`. Inputs:

| Feature | Type | Notes |
| --- | --- | --- |
| `square_footage` | float | interior area (sq ft) |
| `bedrooms` | int | |
| `bathrooms` | float | halves allowed (e.g. 2.5) |
| `year_built` | int | |
| `lot_size` | float | sq ft |
| `distance_to_city_center` | float | miles |
| `school_rating` | float | 0–10 |

Held-out performance: **R² ≈ 0.98**, RMSE ≈ 10.3k, MAE ≈ 7.9k (5-fold CV R² ≈ 0.99).

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/predict` | Batch predictions — body `{ "houses": [ ... ] }` (one or many) |
| `POST` | `/predict/single` | Single prediction from a flat feature object |
| `GET` | `/model-info` | Model coefficients (original units) + performance metrics |
| `GET` | `/health` | Liveness + whether the model is loaded |
| `GET` | `/docs` | Swagger UI / OpenAPI |

## Run locally

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m app.train          # trains + saves models/model.joblib (optional; API self-bootstraps)
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/docs for Swagger.

## Run with Docker

```bash
docker build -t housing-ml-api .
docker run -p 8000:8000 housing-ml-api
```

The model is trained during the image build, so the container is ready on start.

## Tests

```bash
pytest
```

## Example

```bash
curl -X POST http://localhost:8000/predict/single \
  -H "Content-Type: application/json" \
  -d '{"square_footage":1550,"bedrooms":3,"bathrooms":2,"year_built":1997,
       "lot_size":6800,"distance_to_city_center":4.1,"school_rating":7.6}'
```
