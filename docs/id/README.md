# Dokumentasi Bahasa Indonesia — Warehouse Pallet Detector (Day 57)

Selamat datang di dokumentasi teknis lengkap **Warehouse Pallet Detector (PalletVision AI)** (*100 Days of Projects — Day 57*). Seluruh dokumentasi disusun berdasarkan audit langsung terhadap kode, artefak model, dan laporan eksperimen di `https://github.com/MENSTRUE/warehouse-pallet-detector.git`.

## Peta Bacaan
1. **[Dataset Provenance & Card](dataset_provenance.md)** — Sumber Roboflow *"Pallet Detection"* v1i YOLOv8, definisi kelas `pallet`/`ground`, dan audit data.
2. **[Metodologi](methodology.md)** — Deteksi objek YOLOv8n vs YOLO11n, *letterbox* `640x640`, dan NMS.
3. **[Eksperimen](experiments.md)** — Perbandingan YOLOv8n vs YOLO11n dan pemilihan champion.
4. **[Model Card](model_card.md)** — Intended use, input/output ONNX, risiko bias sudut kamera, dan batasan.
5. **[Evaluasi](evaluation.md)** — Metrik uji, *recall by size*, *count error by density*, dan evaluasi eksternal.
6. **[Arsitektur](architecture.md)** — Desain backend FastAPI + ONNX Runtime dan frontend React.
7. **[Reproducibility & Pemulihan](reproducibility.md)** — Setup lokal, Git LFS, backup, dan *disaster recovery*.
8. **[Deployment](deployment.md)** — Konfigurasi `.env`, keamanan, dan *readiness checklist*.
9. **[Keterbatasan](limitations.md)** — Penjelasan mengapa deteksi dominan di lantai/bawah, objek kecil di rak atas, dan batasan klaim.
10. **[Troubleshooting](troubleshooting.md)** — Solusi kendala umum (Git LFS, threshold rak atas, CORS, PowerShell).

> Versi Bahasa Inggris: [`docs/en/README.md`](../en/README.md) | Ringkasan utama: [`README.md`](../../README.md)
