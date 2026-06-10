# Property Market Analysis Backend (App 2)

Spring Boot 3.4.4 (Java 21) service powering **App 2** of the portal. It loads
the housing dataset, computes aggregate market statistics, serves filtered /
sorted property data, and integrates with the Task 1 ML API for "what-if"
analysis. Aggregate computations and ML predictions are **cached** (Caffeine).

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status + ML API reachability |
| `GET` | `/api/market/stats` | Overall aggregate statistics |
| `GET` | `/api/market/segments` | Per-bedroom segment statistics |
| `GET` | `/api/market/distribution?buckets=8` | Price-distribution histogram |
| `GET` | `/api/market/properties` | Filtered + sorted listing (see params) |
| `POST` | `/api/market/what-if` | ML-backed what-if analysis vs segment avg |
| `GET` | `/api/market/model-info` | Proxied model coefficients/metrics |

`/api/market/properties` params: `bedrooms`, `minPrice`, `maxPrice`, `minYear`,
`maxYear`, `sort` (`price|squareFootage|bedrooms|yearBuilt|pricePerSqft|schoolRating`),
`order` (`asc|desc`).

## Caching

`@EnableCaching` + Caffeine. Cached: `marketStats`, `segments`, `distribution`
(static-dataset computations) and `predictions` (keyed by feature set). Spec:
`maximumSize=500, expireAfterWrite=10m` (see `application.yml`).

## Configuration

- `ML_API_URL` — Task 1 ML API base URL (default `http://localhost:8000`).
- `DATASET_PATH` — dataset location (default `classpath:house_price_dataset.csv`).

## Run locally

```bash
ML_API_URL=http://localhost:8000 ./mvnw spring-boot:run
# requires JDK 21+ (compiles to Java 21 bytecode)
```

## Docker

```bash
docker build -t market-backend .
docker run -p 8080:8080 -e ML_API_URL=http://host.docker.internal:8000 market-backend
```

## Tests

```bash
./mvnw test   # MockMvc tests; ML client is mocked
```
