# Methodology — Warehouse Pallet Detector

## 1. Task Formulation
One-stage object detection mapping a single RGB warehouse photograph to bounding boxes, class labels (`pallet` / `ground`), confidence scores, pallet counts (`pallet_count`), and dock occupancy estimates.

## 2. Preprocessing & Model Architectures
- **Input Preprocessing:** Aspect-preserving *letterbox resize* to `640x640` with gray padding `(114, 114, 114)`, RGB scaled to `float32` `[0.0, 1.0]`.
- **Candidate Architectures:**
  - **Baseline:** `YOLOv8n` (*nano*, `models/yolov8n_best.pt`).
  - **Champion:** `YOLO11n` (*nano*, `models/yolo11n_best.pt`, exported to `models/pallet_detector.onnx`).
- **Hyperparameters:** Full training configurations are persisted in [`reports/yolov8n_args.yaml`](../../reports/yolov8n_args.yaml), [`reports/yolo11n_args.yaml`](../../reports/yolo11n_args.yaml), and [`reports/experiment_config.json`](../../reports/experiment_config.json).

## 3. Post-Processing & Operational Rules
- Confidence thresholding (default `0.25`, UI adjustable `0.05–0.95`) followed by pure-NumPy per-class Non-Maximum Suppression (`iou_threshold=0.45`).
- Inverse letterbox coordinate mapping back to original pixel dimensions.
- Class separation: only `pallet` detections increment `pallet_count` and `occupancy_pct`; `ground` is rendered strictly for spatial floor context.
