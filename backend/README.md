# Backend — Warehouse Pallet Detector API (Day 57)

Layanan inferensi FastAPI untuk deteksi dan penghitungan palet gudang berbasis **YOLO ONNX Runtime** (tanpa ketergantungan PyTorch di runtime).

## Arsitektur Modul (`backend/app/`)
- `main.py`: Inisialisasi FastAPI, *lifespan* pemuatan model ONNX, CORS (`localhost:5173–5177`), dan *mount* statis `/static/plots` serta `/static/examples`.
- `core/config.py` & `core/logging.py`: Pengaturan `pydantic-settings` (`.env`) dan logger terstruktur.
- `inference/yolo_onnx_runtime.py`: Pemuatan `models/pallet_detector.onnx` + `models/model_metadata.json`, *letterbox resize* `640x640`, dekoder output Ultralytics & *per-class NMS* pure-NumPy, pemisahan hitungan kelas `pallet` dari `ground`, serta render *bounding box overlay* PNG Base64.
- `schemas/pallet.py` & `services/pallet_service.py`: Skema respons Pydantic dan agregator laporan `reports/` + aset `assets/`.
- `api/routes/health.py` & `api/routes/pallet.py`: Definisi seluruh endpoint REST.

## Endpoint API
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/health` | Status ONNX, nama champion, ukuran input, kelas, dan daftar checkpoint. |
| `GET` | `/api/v1/model-info` | Metadata lengkap, bentuk tensor input/output ONNX, dan daftar kelas. |
| `POST` | `/api/v1/detect` | Multipart form (`file`, `conf_threshold`, `iou_threshold`, `dock_capacity`). Mengembalikan `pallet_count` (hanya kelas `pallet`), `occupancy_pct`, `dock_status`, `detections`, `inference_ms`, dan `annotated_image_data_url`. |
| `GET` | `/api/v1/analytics/overview` | Seluruh laporan CSV/JSON dari `reports/` dan daftar gambar `plots` + `examples`. |

## Setup, Jalankan & Pengujian (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
*Hasil uji terverifikasi:* **6/6 tests passed** dalam `2.20s`.
