# Deployment & Kesiapan Produksi — Warehouse Pallet Detector

## 1. Status Kesiapan
Status saat ini: **Prototipe riset full-stack lokal (*local prototype*)** — **belum siap produksi**.

## 2. Variabel Lingkungan (`.env.example`)
| Variabel | Default | Fungsi |
|---|---|---|
| `APP_ENV` | `development` | Mode lingkungan aplikasi |
| `MODEL_DIR` | `./models` | Direktori model ONNX & metadata |
| `REPORTS_DIR` | `./reports` | Direktori berkas laporan eksperimen |
| `API_HOST` / `API_PORT` | `0.0.0.0` / `8000` | Alamat & port Uvicorn |
| `CORS_ORIGINS` | `localhost:5173–5177` | Origin frontend yang diizinkan |
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL backend untuk frontend |

## 3. Keamanan & Privasi
- Unggahan gambar hanya dibaca di RAM (`io.BytesIO`) dan tidak ditulis ke disk server.
- Validasi batas parameter dan tipe berkas aktif (`HTTP 422`).
- **Belum Tersedia untuk Produksi:** Autentikasi API, batas ukuran unggahan maksimum, *rate limiting*, TLS/HTTPS, dan containerisasi Docker.

## 4. Production Readiness Checklist
- [x] Inferensi ONNX CPU lokal terverifikasi & `6/6 pytest` lulus.
- [x] Frontend TypeScript strict lolos `vite build`.
- [ ] Dukungan deteksi objek kecil rak atas (SAHI / resolusi tinggi).
- [ ] Autentikasi API, upload size limit, HTTPS, & Docker/CI.
