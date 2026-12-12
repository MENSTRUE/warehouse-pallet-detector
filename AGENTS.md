# AGENTS.md — Warehouse Pallet Detector (Day 57 / 100 Days of Projects)

Panduan operasional wajib bagi *coding agent* dan engineer yang bekerja pada repository `warehouse-pallet-detector`.

## 1. Project Context & Source-of-Truth Hierarchy
1. **Bukti Eksperimen & Evaluasi:** `reports/*.json`, `reports/*.csv`, `reports/*.yaml`, dan `notebooks/day57_warehouse_pallet_detector.ipynb`.
2. **Kontrak Model & Checkpoint:** `models/model_metadata.json`, `models/pallet_detector.onnx`, `models/yolo11n_best.pt`, `models/yolov8n_best.pt`.
3. **Kode Aplikasi Aktual:** `backend/app/**`, `backend/tests/**`, `frontend/src/**`, dan `scripts/run_dev.ps1`.
4. **Dokumentasi:** `README.md`, `docs/id/*.md`, `docs/en/*.md`, serta `README.md` per subfolder.

## 2. Filesystem Invariants
- Pertahankan struktur standar: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
- **Dilarang** membuat folder `datasets/` atau `src/` di root repository.
- **Dilarang** memasukkan `models/` atau file checkpoint (`.onnx`, `.pt`) ke `.gitignore`. File `.onnx` dikelola via Git LFS (`.gitattributes`).

## 3. Before – Now – Next
- **Before:** Inisialisasi struktur standar Day 57; bug awal menghitung kelas `ground` sebagai palet dan typo newline pada fitur Export CSV frontend.
- **Now:** Backend FastAPI lolos 6/6 `pytest`, frontend React lolos `tsc -b && vite build`, ONNX `YOLO11N` aktif, dan penghitungan **Pallets Detected** sudah memisahkan kelas `pallet` dari `ground`.
- **Next:** Data rak bertingkat, inferensi *tiled* (SAHI) untuk palet kecil, filter tampilan kelas `ground` di UI, serta Docker + CI.

## 4. Scientific Integrity & Claim Boundaries
- Bedakan tegas: *implemented vs planned*, *verified vs assumed*, *validation vs test vs external evaluation*, *research prototype vs production-ready*.
- Dilarang mengarang angka metrik yang tidak dibaca langsung dari `reports/`.
- Jelaskan secara jujur keterbatasan deteksi rak atas (bias sudut pandang lantai + resolusi `640x640` + *occlusion*).

## 5. Model & Inference Integrity Rules
- `models/pallet_detector.onnx` menggunakan *letterbox resize* `640x640` RGB `[0.0, 1.0]` dengan *padding* `(114, 114, 114)`.
- Hitungan **Pallets Detected** dan **Dock Occupancy** wajib mengecualikan kelas `ground` apabila kelas `pallet` tersedia di `class_names`.

## 6. Coding, Security & Testing Standards
- **Backend (`backend/AGENTS.md`):** FastAPI modular, validasi upload file & batas threshold (`HTTP 422`), jangan simpan gambar ke disk server, wajib lulus `pytest -v`.
- **Frontend (`frontend/AGENTS.md`):** TypeScript `strict: true`, konsumsi API nyata (`API_BASE`), **nol emoji** di seluruh kode/UI, wajib lulus `npm run build`.
- **Bilingual Docs Sync:** Sinkronkan `README.md`, `docs/id/`, dan `docs/en/` pada setiap perubahan fitur/kontrak API.

## 7. Prohibited Actions & Definition of Done
- **Dilarang:** Mengubah artefak eksperimen secara diam-diam, menonaktifkan test agar hijau, membocorkan kunci/rahasia ke Git, atau memakai emoji di kode/UI.
- **Definition of Done:** `pytest` hijau (6/6), `npm run build` hijau, semua tautan relatif Markdown valid, dan commit mengikuti *Conventional Commits*.
