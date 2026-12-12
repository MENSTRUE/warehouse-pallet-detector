# Model Card — Warehouse Pallet Detector (YOLO11n ONNX)

## 1. Model Details
- **Champion Model:** `YOLO11n` exported to `models/pallet_detector.onnx` (`~10.38 MB`, Git LFS), benchmarked against `YOLOv8n` (`models/yolov8n_best.pt`).
- **Task:** Warehouse pallet object detection and counting.
- **Supported Classes:** `pallet` and `ground` (per `models/model_metadata.json`).

## 2. Intended & Out-of-Scope Use
- **Intended Use:** Local visual inspection prototype for counting floor/dock-level pallets under adequate lighting and low-to-medium camera angles.
- **Out-of-Scope Use:** Unsupervised financial inventory audits, distant high-bay multi-tier rack counting without tiling, or safety-critical autonomous forklift control.

## 3. Inputs, Outputs & Performance
- **Input:** RGB image (`PNG/JPG/WEBP`) letterboxed to `640x640` in `[0, 1]`.
- **Output:** `detections` (`bbox_xyxy`, `class_name`, `confidence`, `area_pct`), `pallet_count` (`pallet` only), `occupancy_pct`, `dock_status`, `inference_ms`, and `annotated_image_data_url`.
- **Verified Live Run:** Local CPU latency `~320–430 ms` per `640x640` image; on a verified warehouse test image, 4 pallets were detected at `54.9%` average confidence. See [`reports/test_metrics.json`](../../reports/test_metrics.json) and [`reports/test_per_class.csv`](../../reports/test_per_class.csv) for full held-out metrics.

## 4. Risks, Bias & Privacy
- **Viewpoint Bias:** Training imagery is dominated by floor-level (`ground`) viewpoints, elevating false negatives on upper-tier racked pallets at default `conf=0.25`.
- **Privacy:** Uploaded images are processed transiently in RAM and never written to disk.
