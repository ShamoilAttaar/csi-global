# CSI Global — Housing Price ML Platform

A two-part project:

1. **Task 1 — Housing Price Prediction API**: a containerised scikit-learn
   regression model served via FastAPI.
2. **Task 2 — Multi-Application Next.js Portal**: a unified portal hosting two
   independent applications with different backend technologies (Python and
   Java), both interacting with the ML model from Task 1.

```
┌──────────────────────────────────────────────────────────────┐
│                    Next.js Portal (App Router)                 │
│                                                                │
│   App 1: Property Value Estimator   App 2: Market Analysis     │
│        (Route Handlers / RSC)            (RSC + Route Handlers) │
└───────────────┬───────────────────────────────┬───────────────┘
                │                                 │
        ┌───────▼────────┐               ┌────────▼─────────┐
        │ python-backend │               │   java-backend   │
        │ FastAPI :8001  │               │ Spring Boot :8080│
        └───────┬────────┘               └────────┬─────────┘
                │                                 │
                └──────────────┬──────────────────┘
                               │
                       ┌───────▼────────┐
                       │     ml-api     │
                       │  FastAPI :8000 │  scikit-learn model
                       └────────────────┘
```

## Components

| Dir | Stack | Port | Description |
| --- | --- | --- | --- |
| [ml-api/](ml-api/) | Python 3.12, FastAPI, scikit-learn | 8000 | Task 1 — price prediction model API |
| [python-backend/](python-backend/) | Python 3.12, FastAPI | 8001 | App 1 backend — estimator |
| [java-backend/](java-backend/) | Java 21, Spring Boot 3.4.4 | 8080 | App 2 backend — market analysis |
| [portal/](portal/) | Next.js 16, React 19, Tailwind v4 | 3000 | Unified portal frontend |

## Quick start (Docker)

Bring up the entire stack with one command:

```bash
docker compose up --build
```

Then open:

- **Portal**: http://localhost:3000
- **ML API Swagger**: http://localhost:8000/docs
- **Estimator backend Swagger**: http://localhost:8001/docs
- **Market backend health**: http://localhost:8080/api/health

## Running services individually

Each service has its own README with local-dev and Docker instructions:

- [ml-api/README.md](ml-api/README.md)
- [python-backend/README.md](python-backend/README.md)
- [java-backend/README.md](java-backend/README.md)

For local (non-Docker) development, start them in order — `ml-api` (8000) →
`python-backend` (8001) & `java-backend` (8080) → `portal` (3000). The portal
reads backend URLs from `ML_API_URL`, `PYTHON_BACKEND_URL`, `JAVA_BACKEND_URL`
(defaults point at localhost ports).

## Task 1 — Housing Price Prediction API

- **Model**: `StandardScaler` + `LinearRegression` pipeline trained on the
  provided dataset. R² ≈ 0.98 on a held-out split.
- **Endpoints**: `POST /predict` (single & batch), `POST /predict/single`,
  `GET /model-info` (coefficients + metrics), `GET /health`.
- **Live demo**: Swagger UI at `/docs`.

## Task 2 — Multi-Application Portal

**Shared portal**: App Router, server + client components, RSC for initial data
loading, custom hooks, a cohesive Tailwind design system, dark mode, accessible
components (skip link, focus rings, ARIA), and layout-level loading/error
boundaries.

**App 1 — Property Value Estimator** (Python backend): property form with
client-side validation, prediction results as table + chart, localStorage
history, and a side-by-side comparison view.

**App 2 — Property Market Analysis** (Java backend): dashboard with market
visualisations, segment filters, a what-if tool backed by the ML model, sortable
/ filterable data tables, CSV + PDF export, and Caffeine caching on the backend.

## Tests

```bash
cd ml-api         && pytest         # 6 tests
cd python-backend && pytest         # 4 tests (ML API mocked)
cd java-backend   && ./mvnw test    # 6 tests (ML client mocked)
cd portal         && npm run build  # typecheck + lint + production build
```

## Tech constraints satisfied

Python 3.12+ · FastAPI · scikit-learn · Java 21 · Spring Boot 3.4.4 · Next.js
App Router · Tailwind CSS · Docker.
