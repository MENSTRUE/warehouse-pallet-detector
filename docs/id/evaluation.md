# Evaluasi & Analisis Kesalahan — Warehouse Pallet Detector

## 1. Protokol Evaluasi
Evaluasi dilakukan berlapis pada split validasi, split uji (*held-out test*), dan sampel eksternal:
- **Validasi & Pemilihan Model:** [`reports/validation_comparison.csv`](../../reports/validation_comparison.csv), [`reports/validation_selection.json`](../../reports/validation_selection.json).
- **Evaluasi Uji Utama:** [`reports/test_metrics.json`](../../reports/test_metrics.json), [`reports/test_per_class.csv`](../../reports/test_per_class.csv), [`reports/test_per_image.csv`](../../reports/test_per_image.csv).
- **Analisis Error Spesifik:**
  - Pengaruh ukuran objek: [`reports/recall_by_size.csv`](../../reports/recall_by_size.csv).
  - Kesalahan hitungan berdasarkan kepadatan palet: [`reports/count_error_by_density.csv`](../../reports/count_error_by_density.csv).
  - Generalisasi eksternal: [`reports/external_evaluation.json`](../../reports/external_evaluation.json).
  - Validasi ekspor ONNX: [`reports/onnx_validation.json`](../../reports/onnx_validation.json).

*(Catatan transparansi: angka rinci di dalam berkas CSV/JSON di atas belum disalin manual pada sesi penulisan ini — periksa langsung file sumber atau buka tab **YOLOv8n vs YOLO11n** di aplikasi web.)*

## 2. Bukti Visual Evaluasi
- Kurva metrik uji: `assets/plots/test_BoxPR_curve.png`, `test_BoxF1_curve.png`, `test_BoxP_curve.png`, `test_BoxR_curve.png`, `test_confusion_matrix_normalized.png`, dan `03_count_scatter.png`.
- Analisis kualitatif: `assets/examples/test_random_predictions.png`, `test_worst_cases.png`, dan `external0_predictions.png`.
