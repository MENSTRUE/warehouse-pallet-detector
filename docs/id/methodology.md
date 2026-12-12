# Metodologi Riset — Warehouse Pallet Detector

## 1. Perumusan Tugas
Deteksi objek satu tahap (*one-stage object detection*) yang memetakan satu foto gudang RGB menjadi daftar *bounding box*, label kelas (`pallet` / `ground`), skor *confidence*, jumlah palet (`pallet_count`), serta tingkat okupansi dermaga (*dock occupancy*).

## 2. Pra-pemrosesan & Arsitektur Model
- **Pra-pemrosesan Input:** *Letterbox resize* menjaga rasio aspek ke `640x640` dengan *padding* abu-abu `(114, 114, 114)`, konversi RGB ke `float32` rentang `[0.0, 1.0]`.
- **Kandidat Arsitektur:**
  - **Baseline:** `YOLOv8n` (*nano*, `models/yolov8n_best.pt`).
  - **Champion:** `YOLO11n` (*nano*, `models/yolo11n_best.pt`, diekspor ke `models/pallet_detector.onnx`).
- **Detail Hiperparameter:** Seluruh parameter pelatihan (epoch, batch size, optimizer, augmentasi, learning rate) tercatat lengkap di [`reports/yolov8n_args.yaml`](../../reports/yolov8n_args.yaml), [`reports/yolo11n_args.yaml`](../../reports/yolo11n_args.yaml), dan [`reports/experiment_config.json`](../../reports/experiment_config.json).

## 3. Post-Processing & Aturan Operasional
- Penyaringan ambang batas *confidence* (default `0.25`, dapat diatur di UI `0.05–0.95`) diikuti *per-class Non-Maximum Suppression (NMS)* (`iou_threshold=0.45`).
- Transformasi balik koordinat *bounding box* dari kanvas *letterbox* `640x640` ke dimensi piksel gambar asli.
- Pemisahan kelas: deteksi `pallet` dihitung ke `pallet_count` dan `occupancy_pct`, sementara `ground` hanya ditampilkan sebagai konteks visual lantai.
