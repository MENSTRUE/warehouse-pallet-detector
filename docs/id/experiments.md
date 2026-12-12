# Eksperimen & Pemilihan Champion — Warehouse Pallet Detector

## 1. Desain Eksperimen
Eksperimen dijalankan di [`notebooks/day57_warehouse_pallet_detector.ipynb`](../../notebooks/day57_warehouse_pallet_detector.ipynb) dengan membandingkan dua arsitektur ringan yang cocok untuk inferensi CPU lokal:
- **YOLOv8n** (`models/yolov8n_best.pt`, `6.36 MB`) — log pelatihan pada [`reports/yolov8n_results.csv`](../../reports/yolov8n_results.csv) dan grafik [`assets/plots/yolov8n_training_curves.png`](../../assets/plots/yolov8n_training_curves.png).
- **YOLO11n** (`models/yolo11n_best.pt`, `5.38 MB`) — log pelatihan pada [`reports/yolo11n_results.csv`](../../reports/yolo11n_results.csv) dan grafik [`assets/plots/yolo11n_training_curves.png`](../../assets/plots/yolo11n_training_curves.png).

## 2. Pemilihan Champion & Threshold
- Perbandingan metrik validasi kedua kandidat tercatat pada [`reports/validation_comparison.csv`](../../reports/validation_comparison.csv) dan keputusan seleksi akhir pada [`reports/validation_selection.json`](../../reports/validation_selection.json).
- Analisis ambang batas confidence divisualisasikan pada [`assets/plots/02_threshold_selection.png`](../../assets/plots/02_threshold_selection.png).
- Model pemenang **YOLO11n** diekspor ke `models/pallet_detector.onnx` dan diverifikasi parity-nya pada [`reports/onnx_validation.json`](../../reports/onnx_validation.json).
