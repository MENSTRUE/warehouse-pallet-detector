# Assets — Warehouse Pallet Detector (Day 57)

Direktori ini menyimpan seluruh grafik evaluasi, contoh prediksi, dan tangkapan layar aplikasi web.

## Inventaris Subfolder
- **`plots/` (11 grafik PNG):**
  - `01_dataset_overview.png` — Distribusi dataset & anotasi.
  - `02_threshold_selection.png` — Pemilihan threshold validasi.
  - `03_count_scatter.png` — Scatter plot prediksi jumlah palet vs ground truth.
  - `yolov8n_training_curves.png` & `yolo11n_training_curves.png` — Kurva pelatihan YOLOv8n & YOLO11n.
  - `test_BoxPR_curve.png`, `test_BoxF1_curve.png`, `test_BoxP_curve.png`, `test_BoxR_curve.png` — Kurva evaluasi deteksi uji.
  - `test_confusion_matrix.png` & `test_confusion_matrix_normalized.png` — Confusion matrix uji.
- **`examples/` (4 gambar PNG):**
  - `ground_truth_samples.png`, `test_random_predictions.png`, `test_worst_cases.png`, `external0_predictions.png`.
- **`screenshots/`:**
  - Tempat penyimpanan tangkapan layar konsol web React (`Pallet Inspector`, `YOLOv8n vs YOLO11n`, `Plots & Evidence`).

Seluruh berkas `plots/` dan `examples/` juga disajikan oleh backend melalui `/static/plots` dan `/static/examples`.
