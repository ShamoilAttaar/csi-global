/**
 * Service endpoints. Server-side code (Route Handlers, Server Components)
 * talks to the backends using these URLs. In docker-compose these resolve to
 * service names; locally they default to localhost ports.
 *
 * These are read on the server only — they are NOT prefixed with NEXT_PUBLIC,
 * so they never leak into the client bundle.
 */
export const config = {
  /** App 1 backend — Python / FastAPI (Property Value Estimator). */
  pythonBackendUrl: process.env.PYTHON_BACKEND_URL ?? "http://localhost:8001",
  /** App 2 backend — Java / Spring Boot (Property Market Analysis). */
  javaBackendUrl: process.env.JAVA_BACKEND_URL ?? "http://localhost:8080",
  /** Task 1 ML API — used by both backends; exposed here for health checks. */
  mlApiUrl: process.env.ML_API_URL ?? "http://localhost:8000",
} as const;
