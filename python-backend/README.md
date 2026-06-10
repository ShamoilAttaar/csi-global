# Property Value Estimator Backend (App 1)

FastAPI service that powers **App 1** of the portal. It validates property form
submissions, calls the Task 1 ML model API, and returns enriched estimates
(price + price-per-sqft). The Next.js frontend talks to it via Route Handlers.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/estimate` | Single-property estimate (flat feature object, optional `label`) |
| `POST` | `/estimate/batch` | Multiple properties at once (comparison view) |
| `GET` | `/model-info` | Proxies the ML model's coefficients & metrics |
| `GET` | `/health` | Liveness + whether the ML API is reachable |
| `GET` | `/docs` | Swagger UI |

## Configuration

`ML_API_URL` — base URL of the Task 1 ML API (default `http://localhost:8000`).

## Run locally

```bash
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
ML_API_URL=http://localhost:8000 uvicorn app.main:app --reload --port 8001
```

## Docker

```bash
docker build -t estimator-backend .
docker run -p 8001:8001 -e ML_API_URL=http://host.docker.internal:8000 estimator-backend
```

## Tests

```bash
pytest   # mocks the ML API with respx
```
