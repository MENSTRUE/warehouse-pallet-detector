# Notebooks — Warehouse Pallet Detector (Day 57)

Direktori ini menyimpan notebook eksperimen riset *end-to-end* untuk deteksi palet gudang.

## Daftar Notebook
| File | Ukuran | Deskripsi |
|---|---|---|
| [`day57_warehouse_pallet_detector.ipynb`](day57_warehouse_pallet_detector.ipynb) | ~8.06 MB | Audit dataset *Pallet Detection* (Roboflow v1i YOLOv8), pemeriksaan kebocoran data, pelatihan dan perbandingan **YOLOv8n** vs **YOLO11n**, seleksi champion & threshold validasi, evaluasi uji & eksternal, ekspor `pallet_detector.onnx`, serta pembuatan 18 laporan di `reports/` dan 15 visual di `assets/`. |

## Urutan Eksekusi & Reproducibility
1. **Lingkungan Asal:** Dijalankan pada notebook GPU (konfigurasi lengkap tercatat di [`../reports/experiment_config.json`](../reports/experiment_config.json), [`../reports/yolov8n_args.yaml`](../reports/yolov8n_args.yaml), dan [`../reports/yolo11n_args.yaml`](../reports/yolo11n_args.yaml)).
2. **Input Dataset:** Roboflow *"Pallet Detection"* (`v1i`, format YOLOv8, ~0.15 GB; detail audit di [`../reports/dataset_audit.json`](../reports/dataset_audit.json)).
3. **Keluaran Utama:** `models/pallet_detector.onnx`, `models/yolo11n_best.pt`, `models/yolov8n_best.pt`, `models/model_metadata.json`, seluruh `reports/`, dan seluruh `assets/`.
4. **Tanpa Training Ulang:** Untuk menjalankan aplikasi web lokal, cukup gunakan artefak di `models/` (tarik file ONNX dengan `git lfs pull`).
