# Model Card — Warehouse Pallet Detector (YOLO11n ONNX)

## 1. Detail Model
- **Model Champion:** `YOLO11n` diekspor ke `models/pallet_detector.onnx` (`~10.38 MB`, Git LFS), dengan baseline pembanding `YOLOv8n` (`models/yolov8n_best.pt`).
- **Tugas:** Deteksi objek & penghitungan palet gudang (*object detection & counting*).
- **Kelas Didukung:** `pallet` dan `ground` (sesuai `models/model_metadata.json`).

## 2. Intended Use & Out-of-Scope Use
- **Penggunaan yang Dimaksud:** Prototipe inspeksi visual lokal untuk menghitung palet di area lantai/dermaga gudang pada pencahayaan memadai dan sudut kamera rendah–menengah.
- **Di Luar Cakupan:** Audit inventaris finansial otomatis tanpa pengecekan manusia, deteksi palet rak tinggi bertingkat dari sudut kamera jauh tanpa *tiling*, atau sistem keselamatan *autonomous forklift* waktu nyata.

## 3. Input, Output & Performa
- **Input:** Foto RGB (`PNG/JPG/WEBP`), di-*letterbox* ke `640x640` `[0, 1]`.
- **Output:** Daftar `detections` (`bbox_xyxy`, `class_name`, `confidence`, `area_pct`), `pallet_count` (khusus `pallet`), `occupancy_pct`, `dock_status`, `inference_ms`, dan `annotated_image_data_url`.
- **Uji Live Terverifikasi:** Latensi CPU lokal `~320–430 ms` per gambar `640x640`; pada sampel gudang teruji, 4 palet terdeteksi dengan rata-rata confidence `54.9%`. Untuk metrik mAP, Precision, Recall, dan F1 uji lengkap, rujuk [`reports/test_metrics.json`](../../reports/test_metrics.json) dan [`reports/test_per_class.csv`](../../reports/test_per_class.csv).

## 4. Risiko, Bias & Privasi
- **Bias Sudut Pandang:** Data latih didominasi sudut pandang lantai (`ground`), sehingga palet di rak bertingkat atas berisiko tinggi mengalami *missed detection* (*false negative*) pada `conf=0.25`.
- **Privasi:** Tidak menyimpan foto unggahan ke disk server; pemrosesan bersifat sementara di RAM.
