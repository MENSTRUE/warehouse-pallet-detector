# Evaluation & Error Analysis — Warehouse Pallet Detector

## 1. Evaluation Protocol
Evaluation spans validation selection, held-out testing, and external generalization:
- **Validation & Selection:** [`reports/validation_comparison.csv`](../../reports/validation_comparison.csv), [`reports/validation_selection.json`](../../reports/validation_selection.json).
- **Held-Out Test Metrics:** [`reports/test_metrics.json`](../../reports/test_metrics.json), [`reports/test_per_class.csv`](../../reports/test_per_class.csv), [`reports/test_per_image.csv`](../../reports/test_per_image.csv).
- **Targeted Error Diagnostics:**
  - Object size sensitivity: [`reports/recall_by_size.csv`](../../reports/recall_by_size.csv).
  - Density-conditioned count error: [`reports/count_error_by_density.csv`](../../reports/count_error_by_density.csv).
  - External evaluation: [`reports/external_evaluation.json`](../../reports/external_evaluation.json).
  - ONNX export verification: [`reports/onnx_validation.json`](../../reports/onnx_validation.json).

*(Transparency note: exact scalar entries from the CSV/JSON files above were not manually transcribed in this session — inspect the source files or the **YOLOv8n vs YOLO11n** tab in the web console directly.)*

## 2. Visual Evidence
- Curves & matrices: `assets/plots/test_BoxPR_curve.png`, `test_BoxF1_curve.png`, `test_BoxP_curve.png`, `test_BoxR_curve.png`, `test_confusion_matrix_normalized.png`, and `03_count_scatter.png`.
- Qualitative samples: `assets/examples/test_random_predictions.png`, `test_worst_cases.png`, and `external0_predictions.png`.
