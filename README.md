# Day 57/100 — Warehouse Pallet Detector (PalletVision AI)

> **Dokumentasi Bilingual:** [Bahasa Indonesia (`docs/id/README.md`)](docs/id/README.md) | [English (`docs/en/README.md`)](docs/en/README.md) | [Indeks Dokumentasi (`docs/README.md`)](docs/README.md)

**Warehouse Pallet Detector (PalletVision AI)** adalah sistem *Computer Vision* berbasis **YOLO (`YOLOv8n` vs `YOLO11n`, champion diekspor ke ONNX)** untuk deteksi, penghitungan jumlah palet, dan estimasi kepadatan dermaga gudang (*warehouse pallet detection, count, and dock density estimation*). Proyek ini mencakup audit dataset dan anti-leakage, perbandingan model **YOLOv8n vs YOLO11n**, ekspor ONNX (`models/pallet_detector.onnx`, Git LFS), layanan inferensi lokal **FastAPI**, serta konsol operasional interaktif **React + TypeScript + Tailwind CSS + Recharts**.

---

## 1. Ringkasan Eksekutif

- **Identitas Proyek:** Day 57 dari *100 Days of Projects* (`https://github.com/MENSTRUE/warehouse-pallet-detector.git`).
- **Masalah Nyata:** Penghitungan manual jumlah palet di area *staging* dan dermaga gudang lambat, rawan selisih stok (*inventory discrepancy*), dan menyulitkan pemantauan kapasitas dermaga secara cepat.
- **Pendekatan Teknis:** Deteksi objek satu tahap (*one-stage object detection*) membandingkan **YOLOv8n** (`models/yolov8n_best.pt`) dan **YOLO11n** (`models/yolo11n_best.pt`) pada resolusi `640x640`, dengan model champion **YOLO11n** diekspor ke **`models/pallet_detector.onnx`** (`~10.38 MB`, Git LFS) untuk inferensi CPU lokal tanpa ketergantungan PyTorch di runtime API.
- **Status Saat Ini:** Prototipe riset *full-stack* berjalan lokal secara *end-to-end* — backend FastAPI lolos **6/6 automated pytest** (`2.20s`), frontend TypeScript + Vite lolos **production build** (`2.69s`, `1.995` modul, 0 error), dan uji langsung UI pada foto gudang berhasil mendeteksi 4 palet (`360.49 ms` CPU, `54.9%` rata-rata confidence) dengan pengecualian kelas `ground` dari hitungan palet. **Belum** *production-ready* (tanpa autentikasi API, tanpa Docker/CI, dan belum terhubung ke aliran kamera CCTV RTSP).
- **Kejujuran Bukti:** Seluruh struktur, tautan, dan perilaku runtime diverifikasi langsung. Nilai numerik rinci yang berada di dalam `reports/test_metrics.json`, `reports/validation_comparison.csv`, `reports/dataset_audit.json`, dan `reports/onnx_validation.json` tidak dibaca baris demi baris pada sesi penulisan ini sehingga ditandai secara transparan sebagai *belum terverifikasi langsung pada ringkasan teks* dan ditautkan langsung ke berkas sumber aslinya di `reports/`.

---

## 2. Pernyataan Masalah, Target Pengguna & Mini-PRD

| Aspek Mini-PRD | Detail |
|---|---|
| **Real Problem** | Operator gudang membutuhkan penghitungan cepat jumlah palet di lantai/dermaga untuk memantau kapasitas staging dan mengurangi pencatatan manual. |
| **Target User** | Operator gudang (*warehouse staff*), supervisor *dock staging*, dan analis operasional logistik. |
| **Core Outcome** | Unggah foto area gudang menghasilkan *bounding box* palet, jumlah palet terdeteksi (tidak menghitung kelas `ground`), estimasi okupansi dermaga (`EMPTY`, `OPTIMAL`, `HIGH_DENSITY`, `OVER_CAPACITY`), dan log sesi CSV. |
| **1-Day MVP Scope** | Unggah foto tunggal (`PNG/JPG/WEBP`), slider *Confidence Threshold*, *NMS IoU Threshold*, dan *Dock Capacity Limit*, perbandingan metrik YOLOv8n vs YOLO11n dari `reports/`, serta galeri plot & contoh prediksi. |
| **Non-Goals** | Tidak melakukan *multi-object tracking* lintas frame video CCTV RTSP, tidak membaca barcode/SKU pada palet, dan bukan sistem *automated inventory ERP* produksi tanpa validasi operator. |
| **Constraints** | Inferensi CPU lokal pada input `640x640`, bias sudut kamera rendah/lantai pada data latih, serta tantangan *occlusion* pada palet kecil di rak bertingkat atas. |

### Pertanyaan Riset & Objektif
1. Bagaimana perbandingan performa deteksi dan kesalahan penghitungan antara **YOLOv8n** dan **YOLO11n** pada dataset *Pallet Detection*?
2. Bagaimana pengaruh ukuran objek (`reports/recall_by_size.csv`) dan kepadatan palet (`reports/count_error_by_density.csv`) terhadap akurasi penghitungan?
3. Bagaimana menyajikan model champion dalam format ONNX lokal dengan validasi ketat dan pemisahan kelas `pallet` vs `ground` di lapisan aplikasi?

---

## 3. Before – Now – Next

| Fase | Status & Ringkasan |
|---|---|
| **Before** | Repository baru diinisialisasi tanpa kode aplikasi; pada pengujian awal UI, kelas `ground` ikut terhitung sebagai palet (5 terdeteksi padahal 4 palet + 1 `ground`) dan terdapat kesalahan *escape newline* pada tombol *Export CSV* di frontend. |
| **Now** | Struktur standar proyek lengkap; notebook eksperimen (`notebooks/day57_warehouse_pallet_detector.ipynb`), 3 artefak model (`pallet_detector.onnx` via Git LFS, `yolo11n_best.pt`, `yolov8n_best.pt`), `model_metadata.json`, 18 berkas laporan di `reports/`, 15 aset visual di `assets/`, backend FastAPI (**6/6 pytest passed**), dan frontend React (**Vite production build passed**) sudah berjalan lokal. Bug penghitungan kelas `ground` sudah diperbaiki agar **Pallets Detected** & **Dock Occupancy** hanya menghitung kelas `pallet`. |
| **Next** | Menambahkan dataset sudut pandang rak bertingkat (*high-rack / elevated angle*) dan eksperimen *tiling* (SAHI) atau resolusi `960–1280` untuk meningkatkan *recall* palet kecil di rak atas; menambahkan opsi filter sembunyikan kotak `ground` di UI, autentikasi API, Dockerfile, dan CI GitHub Actions. |

---

## 4. Status Implementasi & Kematangan Fitur

| Komponen / Fitur | Status | Bukti Verifikasi |
|---|---|---|
| Notebook Riset & Komparasi YOLOv8n vs YOLO11n | **Implemented** | `notebooks/day57_warehouse_pallet_detector.ipynb` (8,060.3 KB) |
| Model Champion ONNX & Checkpoint PyTorch | **Implemented & Loaded** | `models/pallet_detector.onnx` (10.38 MB, Git LFS), `yolo11n_best.pt`, `yolov8n_best.pt`; validasi di `reports/onnx_validation.json` |
| Backend FastAPI (`/health`, `/model-info`, `/detect`, `/analytics/overview`) | **Implemented & Tested** | `pytest backend/tests -v` (**6/6 passed** dalam 2.20 detik) |
| Pemisahan Hitungan Kelas `pallet` vs `ground` | **Verified** | Uji langsung UI: 5 deteksi total (1 `GROUND` + 4 `PALLET`) dihitung tepat sebagai **4 Pallets Detected** |
| Frontend React PalletVision Console (3 Tab) | **Implemented & Built** | `tsc -b && vite build` (`1.995` modul, 0 error TypeScript, `2.69s`) |
| Filter Tampilan Kotak `GROUND` di Overlay UI | **Planned** | Saat ini `GROUND` tetap digambar untuk konteks lantai, namun tidak dihitung sebagai palet |
| Streaming CCTV RTSP, Autentikasi API, Docker & CI/CD | **Planned** | Belum diimplementasikan (prototipe lokal) |

---

## 5. Arsitektur Sistem & Alur Kerja End-to-End

```mermaid
flowchart LR
    U[Operator Gudang] -->|Upload PNG/JPG/WEBP + Thresholds| FE[React + Tailwind + Recharts :5173]
    FE -->|POST /api/v1/detect| API[FastAPI Backend :8000]
    API -->|Letterbox 640x640 RGB 0..1| ONNX[ONNX Runtime pallet_detector.onnx]
    ONNX -->|Decode + Per-Class NMS| CNT[Filter Kelas pallet untuk Count & Occupancy]
    CNT -->|Render BBox PNG Base64 + JSON Telemetry| FE
    API -->|GET /api/v1/analytics/overview| REP[(reports/*.csv & *.json)]
    API -->|Static /static/plots & /examples| ASS[(assets/plots & examples)]
```

---

## 6. Dataset, Provenance, Audit & Anti-Leakage

- **Dataset Asli:** **Roboflow *"Pallet Detection"* (`v1i`, format YOLOv8)** — ukuran paket `~0.15 GB` (`PACKAGE_CRC_PASS`, `0` kegagalan integritas).
- **Tautan Sumber Resmi:** Portal publik [Roboflow Universe](https://universe.roboflow.com/) — katalog pencarian [Roboflow Universe: Pallet Detection](https://universe.roboflow.com/search?q=Pallet+Detection). *(Catatan transparansi: slug workspace Roboflow spesifik dan teks lisensi eksak yang tercatat saat pengunduhan tersimpan di [`reports/dataset_audit.json`](reports/dataset_audit.json) serta sel awal [`notebooks/day57_warehouse_pallet_detector.ipynb`](notebooks/day57_warehouse_pallet_detector.ipynb) dan **belum dibaca langsung baris-per-baris pada sesi dokumentasi ini** — verifikasi berkas tersebut sebelum distribusi komersial.)*
- **Definisi Kelas (Terverifikasi dari Runtime & Metadata):**
  - `pallet`: Objek palet kayu/plastik di area gudang yang dihitung ke metrik **Pallets Detected** dan **Dock Occupancy**.
  - `ground`: Area lantai/permukaan dasar gudang sebagai konteks spasial (ditampilkan di overlay & tabel deteksi, tetapi **tidak** dihitung ke jumlah palet).
- **Audit Kualitas, Split & Anti-Leakage:**
  - Audit dataset & statistik: [`reports/dataset_audit.json`](reports/dataset_audit.json).
  - Distribusi *split* (`train` / `valid` / `test`): [`reports/split_summary.csv`](reports/split_summary.csv).
  - Audit kebocoran data (*leakage*): [`reports/leakage_audit.json`](reports/leakage_audit.json).
  - Evaluasi eksternal: [`reports/external_evaluation.json`](reports/external_evaluation.json).

---

## 7. Arsitektur Model, Eksperimen & Pemilihan Champion

- **Kandidat Model yang Dibandingkan:**
  1. **YOLOv8n** (`models/yolov8n_best.pt`, `6.36 MB`) — konfigurasi di [`reports/yolov8n_args.yaml`](reports/yolov8n_args.yaml), histori per epoch di [`reports/yolov8n_results.csv`](reports/yolov8n_results.csv).
  2. **YOLO11n** (`models/yolo11n_best.pt`, `5.38 MB`) — konfigurasi di [`reports/yolo11n_args.yaml`](reports/yolo11n_args.yaml), histori per epoch di [`reports/yolo11n_results.csv`](reports/yolo11n_results.csv).
- **Champion Terpilih:** **YOLO11n** (terverifikasi dari badge model aktif `YOLO11N` yang dimuat dari `models/model_metadata.json` dan diekspor ke `models/pallet_detector.onnx`).
- **Logika Seleksi & Konfigurasi:** Tercatat resmi di [`reports/experiment_config.json`](reports/experiment_config.json), [`reports/validation_comparison.csv`](reports/validation_comparison.csv), dan [`reports/validation_selection.json`](reports/validation_selection.json).

---

## 8. Metrik Evaluasi & Bukti Visual Eksperimen

### Status Verifikasi Metrik
- **Pengujian Inferensi Live Terverifikasi (CPU Lokal, `640x640`, `conf=0.25`, `iou=0.45`):**
  - Sampel foto gudang `1564562504-1886058_jpg...`: **`4` palet terdeteksi** (`1` deteksi `GROUND` diabaikan dari hitungan), rata-rata confidence **`54.9%`**, latensi **`360.49 ms`**, status `OPTIMAL` (`67%` pada kapasitas 6 palet).
- **Metrik Held-Out Test, Per-Kelas, Ukuran & Validasi ONNX:** *Belum disalin angka eksaknya secara manual ke tabel ini* — seluruh angka resmi tersedia di:
  - [`reports/test_metrics.json`](reports/test_metrics.json) & [`reports/test_per_class.csv`](reports/test_per_class.csv)
  - [`reports/test_per_image.csv`](reports/test_per_image.csv)
  - [`reports/recall_by_size.csv`](reports/recall_by_size.csv) & [`reports/count_error_by_density.csv`](reports/count_error_by_density.csv)
  - [`reports/onnx_validation.json`](reports/onnx_validation.json) & [`reports/external_evaluation.json`](reports/external_evaluation.json)

### Grafik Evaluasi Eksperimen (`assets/plots/`)

![Ringkasan Dataset Day 57](assets/plots/01_dataset_overview.png)
*Ringkasan distribusi kelas, jumlah gambar, dan statistik dataset (`assets/plots/01_dataset_overview.png`).*

![Kurva Training YOLO11n](assets/plots/yolo11n_training_curves.png)
*Kurva pelatihan dan validasi model champion YOLO11n (`assets/plots/yolo11n_training_curves.png`).*

![Kurva Training YOLOv8n](assets/plots/yolov8n_training_curves.png)
*Kurva pelatihan dan validasi baseline YOLOv8n (`assets/plots/yolov8n_training_curves.png`).*

![Seleksi Threshold Validasi](assets/plots/02_threshold_selection.png)
*Analisis pemilihan ambang batas confidence pada split validasi (`assets/plots/02_threshold_selection.png`).*

![Kurva Box Precision-Recall Uji](assets/plots/test_BoxPR_curve.png)
*Kurva Precision-Recall (PR) deteksi bounding box pada data uji (`assets/plots/test_BoxPR_curve.png`).*

![Kurva Box F1 Uji](assets/plots/test_BoxF1_curve.png)
*Kurva F1 terhadap ambang batas confidence pada data uji (`assets/plots/test_BoxF1_curve.png`).*

![Confusion Matrix Uji Ternormalisasi](assets/plots/test_confusion_matrix_normalized.png)
*Confusion matrix ternormalisasi pada evaluasi uji (`assets/plots/test_confusion_matrix_normalized.png`).*

![Scatter Prediksi vs Ground Truth Jumlah Palet](assets/plots/03_count_scatter.png)
*Perbandingan jumlah palet terprediksi terhadap ground truth per gambar uji (`assets/plots/03_count_scatter.png`).*

### Contoh Prediksi & Analisis Kesalahan (`assets/examples/`)

![Sampel Ground Truth](assets/examples/ground_truth_samples.png)
*Contoh anotasi ground truth pada dataset latih/uji (`assets/examples/ground_truth_samples.png`).*

![Contoh Prediksi Uji Acak](assets/examples/test_random_predictions.png)
*Contoh hasil prediksi acak model champion pada split uji (`assets/examples/test_random_predictions.png`).*

![Kasus Terburuk Evaluasi Uji](assets/examples/test_worst_cases.png)
*Analisis kasus kegagalan terburuk (missed detections / false positives) pada data uji (`assets/examples/test_worst_cases.png`).*

![Prediksi Evaluasi Eksternal](assets/examples/external0_predictions.png)
*Hasil evaluasi generalisasi pada sampel gambar eksternal (`assets/examples/external0_predictions.png`).*

### Tangkapan Layar Aplikasi (`assets/screenshots/`)
<!-- AUTO_SCREENSHOTS_START -->
![Warehouse Pallet Detector Screenshot 1](assets/screenshots/Screenshot%202026-12-12%20194033.png)
*Tangkapan layar 1 (ssets/screenshots/Screenshot 2026-12-12 194033.png).*

![Warehouse Pallet Detector Screenshot 2](assets/screenshots/Screenshot%202026-12-12%20194152.png)
*Tangkapan layar 2 (ssets/screenshots/Screenshot 2026-12-12 194152.png).*

![Warehouse Pallet Detector Screenshot 3](assets/screenshots/Screenshot%202026-12-12%20194203.png)
*Tangkapan layar 3 (ssets/screenshots/Screenshot 2026-12-12 194203.png).*

<!-- AUTO_SCREENSHOTS_END -->

---

## 9. Artefak Model, Checksum & Inferensi Tanpa Training Ulang

Folder `models/` **tidak pernah di-ignore oleh Git**. File `models/pallet_detector.onnx` (`~10.38 MB`) dikelola via **Git LFS** (`.gitattributes`), sedangkan `yolo11n_best.pt`, `yolov8n_best.pt`, dan `model_metadata.json` tersimpan langsung di repository.

### Cara Mengunduh Model & Verifikasi Checksum (Windows PowerShell)
```powershell
git lfs install
git clone https://github.com/MENSTRUE/warehouse-pallet-detector.git
cd warehouse-pallet-detector
git lfs pull

# Verifikasi checksum SHA-256 seluruh artefak model
Get-FileHash models\pallet_detector.onnx, models\yolo11n_best.pt, models\yolov8n_best.pt -Algorithm SHA256 | Format-Table -AutoSize
```

### Kontrak Inferensi ONNX (`backend/app/inference/yolo_onnx_runtime.py`)
- **Input:** Tensor `float32` `(1, 3, 640, 640)`, kanal `RGB`, rentang `[0.0, 1.0]` setelah *letterbox resize* dengan *padding* abu-abu `(114, 114, 114)`.
- **Post-Processing:** Mendukung otomatis format output standar Ultralytics `(4 + C, N)` / `(N, 4 + C)` dengan *per-class NMS* pure-NumPy maupun format *end-to-end* `(N, 6)`, mengembalikan koordinat ke dimensi gambar asli, serta memisahkan hitungan kelas `pallet` dari `ground`.

---

## 10. Struktur Repository Aktual

```text
warehouse-pallet-detector/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .gitattributes
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day57_warehouse_pallet_detector.ipynb
├── models/
│   ├── README.md
│   ├── model_metadata.json
│   ├── pallet_detector.onnx            # Champion ONNX (Git LFS)
│   ├── yolo11n_best.pt                 # Checkpoint PyTorch YOLO11n
│   └── yolov8n_best.pt                 # Checkpoint PyTorch YOLOv8n
├── reports/
│   ├── README.md
│   └── ... (18 berkas audit, metrik & log JSON/CSV/YAML)
├── assets/
│   ├── README.md
│   ├── plots/                          # 11 grafik PNG
│   ├── examples/                       # 4 gambar contoh prediksi & error PNG
│   ├── screenshots/                    # Tangkapan layar UI aplikasi
│   └── diagrams/
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/ (health.py, pallet.py)
│   │   ├── core/ (config.py, logging.py)
│   │   ├── inference/ (yolo_onnx_runtime.py)
│   │   ├── schemas/ (pallet.py)
│   │   └── services/ (pallet_service.py)
│   └── tests/ (test_api.py)
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/
│       ├── pages/PalletDetectorConsole.tsx
│       ├── services/api.ts
│       └── types/pallet.ts
├── docs/
│   ├── README.md
│   ├── id/ (11 berkas dokumentasi lengkap Bahasa Indonesia)
│   └── en/ (11 berkas dokumentasi lengkap English)
└── scripts/
    ├── README.md
    └── run_dev.ps1
```

---

## 11. Instalasi, Menjalankan Aplikasi & Pengujian (Windows PowerShell)

### Prasyarat Hardware & Software
- **OS:** Windows 10/11 (PowerShell 5.1+ / 7+), Linux, atau macOS.
- **Software:** Python `3.11+`, Node.js `18+` & `npm`, Git + **Git LFS**.
- **Hardware:** CPU multi-core (inferensi lokal ~320–430 ms per gambar `640x640`), RAM minimal 4 GB.

### Setup & Uji End-to-End
```powershell
# 1. Setup Backend & Uji Pytest
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

# 2. Setup Frontend & Uji Production Build
cd frontend
npm install
npm run build
cd ..

# 3. Jalankan Backend (:8000) & Frontend (:5173)
.\scripts\run_dev.ps1
```

### Contoh Uji API via PowerShell
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/health"
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/model-info"
```

---

## 12. Keterbatasan, Batasan Klaim, Keamanan & Roadmap

### Keterbatasan Utama & Penjelasan Perilaku Deteksi (Penting Agar Tidak Salah Sangka)
1. **Deteksi Dominan pada Area Lantai / Rak Bawah (Bukan Bug Koordinat):** Pada foto lorong gudang bertingkat, model cenderung hanya mendeteksi palet di area lantai bawah pada *confidence threshold* standar `0.25`. Hal ini disebabkan oleh kombinasi tiga faktor nyata:
   - **Bias sudut pandang & anotasi dataset latih:** Dataset *Pallet Detection* didominasi sudut pandang rendah (*forklift / ground-level*), sehingga palet di permukaan lantai (`ground`) jauh lebih sering teranotasi dibandingkan palet di rak tingkat atas.
   - **Batas resolusi input `640x640` pada objek kecil & *occlusion*:** Palet di lantai bawah saja sering kali hanya menempati `0.12%–0.52%` luas frame; palet di rak atas lebih kecil, lebih gelap, dan terhalang tiang besi rak sehingga skor *confidence*-nya jatuh di bawah `0.25` (lihat detail recall objek kecil di [`reports/recall_by_size.csv`](reports/recall_by_size.csv)).
   - **Solusi eksplorasi cepat di UI:** Pengguna dapat menurunkan slider **Confidence Threshold** (misal ke `0.10–0.15`) untuk melihat kandidat deteksi objek kecil dengan konsekuensi potensi *false positive* lebih tinggi.
2. **Pemisahan Kelas `ground` vs `pallet`:** Kotak `GROUND` tetap digambar pada overlay dan tabel untuk konteks area lantai, tetapi secara sengaja **dikecualikan** dari metrik **Pallets Detected** dan **Dock Occupancy**.
3. **Bukan Sistem Produksi / CCTV Real-Time:** Aplikasi masih berupa prototipe lokal tanpa autentikasi, *rate limiting*, *database* persisten, atau integrasi RTSP. Gambar unggahan hanya diproses di RAM (`io.BytesIO`) dan tidak disimpan ke disk server.

### Roadmap Prioritas
- **P0 (Performa Objek Kecil & Rak Atas):** Tambah data foto sudut rak bertingkat (*multi-tier racking*), evaluasi inferensi *tiled* (SAHI) atau resolusi lebih tinggi (`960/1280`).
- **P1 (UX Operasional):** Tambah *toggle* tampilkan/sembunyikan bounding box kelas `ground` di overlay UI dan dukungan *batch multi-image upload*.
- **P2 (Kesiapan Produksi):** Tambah autentikasi API, `Dockerfile` + `docker-compose.yml`, dan GitHub Actions CI (`pytest` + `vite build`).

---

## 13. Troubleshooting Ringkas & FAQ

- **Mengapa hanya palet di bagian bawah/lantai yang terdeteksi?** Karena bias sudut kamera rendah pada data latih dan batas resolusi `640x640` terhadap objek kecil/terhalang di rak atas; coba geser **Confidence Threshold** ke `0.10–0.15` untuk menguji sensitivitas.
- **File `models/pallet_detector.onnx` gagal dimuat (`~130 byte`)?** Itu pointer Git LFS; jalankan `git lfs pull`.
- **Detail lengkap & Disaster Recovery:** Lihat [`docs/id/troubleshooting.md`](docs/id/troubleshooting.md) dan [`docs/id/reproducibility.md`](docs/id/reproducibility.md).

---

## 14. Lisensi & Referensi Dokumentasi

- **Lisensi Kode:** [MIT License](LICENSE) — Copyright (c) 2026 Wafa Bila Syaefurokhman.
- **Lisensi Dataset & Model:** Mengikuti ketentuan sumber dataset Roboflow Universe (periksa [`reports/dataset_audit.json`](reports/dataset_audit.json)) serta lisensi Ultralytics untuk pelatihan checkpoint YOLO.
- **Dokumentasi Lengkap:**
  - Bahasa Indonesia: [`docs/id/README.md`](docs/id/README.md)
  - English: [`docs/en/README.md`](docs/en/README.md)
  - Aturan AI Agent: [`AGENTS.md`](AGENTS.md)
