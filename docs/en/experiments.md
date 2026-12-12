# Experiments & Champion Selection — Warehouse Pallet Detector

## 1. Experimental Design
Experiments were run in [`notebooks/day57_warehouse_pallet_detector.ipynb`](../../notebooks/day57_warehouse_pallet_detector.ipynb) comparing two lightweight detectors suited for local CPU deployment:
- **YOLOv8n** (`models/yolov8n_best.pt`, `6.36 MB`) — epoch logs in [`reports/yolov8n_results.csv`](../../reports/yolov8n_results.csv) and curves in [`assets/plots/yolov8n_training_curves.png`](../../assets/plots/yolov8n_training_curves.png).
- **YOLO11n** (`models/yolo11n_best.pt`, `5.38 MB`) — epoch logs in [`reports/yolo11n_results.csv`](../../reports/yolo11n_results.csv) and curves in [`assets/plots/yolo11n_training_curves.png`](../../assets/plots/yolo11n_training_curves.png).

## 2. Champion & Threshold Selection
- Validation comparison is archived in [`reports/validation_comparison.csv`](../../reports/validation_comparison.csv) and final selection rationale in [`reports/validation_selection.json`](../../reports/validation_selection.json).
- Threshold sweep analysis is plotted in [`assets/plots/02_threshold_selection.png`](../../assets/plots/02_threshold_selection.png).
- The winning **YOLO11n** model was exported to `models/pallet_detector.onnx` with export parity logged in [`reports/onnx_validation.json`](../../reports/onnx_validation.json).
