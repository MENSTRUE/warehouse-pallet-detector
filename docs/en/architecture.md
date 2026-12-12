# System Architecture — Warehouse Pallet Detector

## 1. Core Services
- **Backend (`backend/`, port `8000`):** FastAPI + Uvicorn + ONNX Runtime (`CPUExecutionProvider`) + NumPy + Pillow + Pandas (zero PyTorch runtime dependency).
- **Frontend (`frontend/`, port `5173`):** React 18 + TypeScript Strict + Vite 6 + Tailwind CSS + Recharts + Lucide Icons.

## 2. Inference Pipeline (`backend/app/inference/yolo_onnx_runtime.py`)
1. On startup (`lifespan`), `YoloOnnxRuntime.load()` reads `models/model_metadata.json` and initializes `models/pallet_detector.onnx` via `onnxruntime.InferenceSession`.
2. On `POST /api/v1/detect`:
   - Validates `conf_threshold` (`0.01–0.99`), `iou_threshold` (`0.05–0.99`), `dock_capacity` (`1–100`), and Pillow image decoding (`HTTP 422` on invalid input).
   - Letterbox resizes to `640x640` RGB `[0, 1]` -> runs ONNX inference -> decodes detections + pure-NumPy per-class NMS -> maps boxes back to original pixel coordinates.
   - Filters `pallet` detections for `pallet_count`, `avg_confidence`, `occupancy_pct`, and `dock_status` (`EMPTY`, `OPTIMAL`, `HIGH_DENSITY`, `OVER_CAPACITY`).
   - Renders bounding box overlays and returns a Base64 PNG data URL.

## 3. API Endpoints
- `GET /health` — ONNX readiness and class list.
- `GET /api/v1/model-info` — Tensor I/O shapes, checkpoints, and metadata.
- `POST /api/v1/detect` — Single-image pallet detection and counting.
- `GET /api/v1/analytics/overview` — CSV/JSON report snapshots and visual asset lists.
