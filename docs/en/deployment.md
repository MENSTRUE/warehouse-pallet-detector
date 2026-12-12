# Deployment & Readiness — Warehouse Pallet Detector

## 1. Current Maturity
Status: **Local full-stack research prototype** — **not production-ready**.

## 2. Environment Variables (`.env.example`)
| Variable | Default | Purpose |
|---|---|---|
| `APP_ENV` | `development` | Application runtime mode |
| `MODEL_DIR` | `./models` | ONNX and metadata directory |
| `REPORTS_DIR` | `./reports` | Experiment reports directory |
| `API_HOST` / `API_PORT` | `0.0.0.0` / `8000` | Uvicorn bind address and port |
| `CORS_ORIGINS` | `localhost:5173–5177` | Allowed frontend origins |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend base URL for frontend |

## 3. Security & Privacy Posture
- Uploaded images are decoded in RAM (`io.BytesIO`) and never persisted to disk.
- Threshold ranges and image readability are strictly validated (`HTTP 422`).
- **Missing for Production:** API authentication, max upload size limits, rate limiting, TLS/HTTPS, and Docker packaging.

## 4. Production Readiness Checklist
- [x] Local ONNX CPU inference verified & `6/6 pytest` passing.
- [x] Frontend TypeScript strict build passing (`vite build`).
- [ ] Upper-rack small-object detection support (SAHI / higher resolution).
- [ ] API authentication, upload limits, HTTPS, & Docker/CI.
