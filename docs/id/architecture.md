# Arsitektur Sistem — Warehouse Pallet Detector

## 1. Komponen Utama
- **Backend (`backend/`, port `8000`):** FastAPI + Uvicorn + ONNX Runtime (`CPUExecutionProvider`) + NumPy + Pillow + Pandas. Tidak membutuhkan PyTorch di runtime inferensi.
- **Frontend (`frontend/`, port `5173`):** React 18 + TypeScript Strict + Vite 6 + Tailwind CSS + Recharts + Lucide Icons.

## 2. Alur Inferensi (`backend/app/inference/yolo_onnx_runtime.py`)
1. Saat *startup* (`lifespan`), `YoloOnnxRuntime.load()` membaca `models/model_metadata.json` dan memuat `models/pallet_detector.onnx` ke `onnxruntime.InferenceSession`.
2. Saat `POST /api/v1/detect` dipanggil:
   - Validasi rentang `conf_threshold` (`0.01–0.99`), `iou_threshold` (`0.05–0.99`), `dock_capacity` (`1–100`), dan integritas gambar Pillow (`HTTP 422` bila invalid).
   - *Letterbox resize* ke `640x640` RGB `[0, 1]` -> inferensi ONNX -> dekode kotak + *per-class NMS* pure-NumPy -> pemetaan ulang ke resolusi gambar asli.
   - Filter kelas `pallet` untuk menghitung `pallet_count`, `avg_confidence`, `occupancy_pct`, dan `dock_status` (`EMPTY`, `OPTIMAL`, `HIGH_DENSITY`, `OVER_CAPACITY`).
   - Render bounding box + label confidence pada salinan gambar dan kirim sebagai PNG Base64.

## 3. Kontrak API
- `GET /health` — Status model ONNX & kelas.
- `GET /api/v1/model-info` — Bentuk tensor input/output, checkpoint, dan metadata.
- `POST /api/v1/detect` — Deteksi & penghitungan palet dari satu gambar.
- `GET /api/v1/analytics/overview` — Laporan CSV/JSON dan daftar gambar `plots`/`examples`.
