# Property Portal (Next.js frontend)

The unified portal for **Task 2** — a single Next.js (App Router) application
hosting two independent apps that talk to different backends, both powered by
the Task 1 ML model.

- **App 1 — Property Value Estimator** (`/estimator`) → Python backend (FastAPI)
- **App 2 — Property Market Analysis** (`/market`) → Java backend (Spring Boot)

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Recharts ·
react-hook-form + zod · jsPDF.

## Architecture highlights

- **Server vs client components**: dashboards/landing use React Server
  Components for initial data loading; interactive pieces (forms, explorer,
  what-if) are client components.
- **Data fetching**: Route Handlers under `src/app/api/*` proxy to the backends
  with server-side zod validation, keeping backend URLs server-only. The market
  dashboard fetches directly from the Java backend in an RSC.
- **Design system**: tokens in `globals.css` (theme, dark mode, focus rings,
  reduced-motion) + UI primitives in `src/components/ui`.
- **Custom hooks**: `useLocalStorage`, `useEstimateHistory`, `useEstimate`,
  `useProperties`.
- **Accessibility**: skip link, visible focus, ARIA roles, labelled fields.
- **State / persistence**: estimate history persisted in localStorage; form
  state via react-hook-form; comparison/what-if via component state.

## Structure

```
src/
├── app/
│   ├── page.tsx              portal home (RSC, live backend health)
│   ├── layout.tsx            shared nav + footer + a11y skip link
│   ├── loading.tsx error.tsx not-found.tsx   layout-level boundaries
│   ├── estimator/            App 1 pages (estimate / history / compare)
│   ├── market/               App 2 pages (dashboard / what-if)
│   └── api/                  Route Handlers (proxy + validation)
├── components/  ui · layout · charts · estimator · market
├── hooks/       custom hooks
└── lib/         config · constants · types · api clients · export utils
```

## Develop locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Backend URLs are read on the server from env vars (defaults in `src/lib/config.ts`):

```bash
ML_API_URL=http://localhost:8000 \
PYTHON_BACKEND_URL=http://localhost:8001 \
JAVA_BACKEND_URL=http://localhost:8080 \
npm run dev
```

Start the backends first (see the repo root README), or run the whole stack
with `docker compose up --build` from the repo root.

## Build & quality

```bash
npm run build        # typecheck + lint + production (standalone) build
npm run lint
```
