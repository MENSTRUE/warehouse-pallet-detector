# Reports — Warehouse Pallet Detector (Day 57)

Direktori ini menyimpan 18 berkas bukti audit dataset, konfigurasi pelatihan, perbandingan model, validasi ONNX, dan evaluasi uji.

## Kategorisasi Berkas Laporan (18 Berkas)

| Kategori | Berkas |
|---|---|
| **Dataset & Leakage Audit** | `dataset_audit.json`, `split_summary.csv`, `leakage_audit.json`, `artifact_manifest.json` |
| **Konfigurasi & Training Logs** | `experiment_config.json`, `yolov8n_args.yaml`, `yolov8n_results.csv`, `yolo11n_args.yaml`, `yolo11n_results.csv` |
| **Seleksi Champion & Validasi** | `validation_comparison.csv`, `validation_selection.json`, `onnx_validation.json` |
| **Evaluasi Uji & Error Analysis** | `test_metrics.json`, `test_per_class.csv`, `test_per_image.csv`, `recall_by_size.csv`, `count_error_by_density.csv`, `external_evaluation.json` |

## Konsumsi oleh Aplikasi
Endpoint `GET /api/v1/analytics/overview` membaca seluruh berkas `.csv` (<=500 KB, maks 200 baris) dan `.json` (<=250 KB) dari folder ini untuk dirender menjadi grafik batang, kurva belajar mAP50, dan tabel inspektor pada tab **YOLOv8n vs YOLO11n** di frontend.
