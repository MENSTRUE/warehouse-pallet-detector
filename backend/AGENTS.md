# backend/AGENTS.md — Warehouse Pallet Detector

Aturan khusus pengembangan backend FastAPI (`backend/`):
- **Kontrak Inferensi ONNX:** Gunakan *letterbox resize* ke `640x640` RGB `[0, 1]` (*padding* `114`), *per-class NMS*, dan transformasi balik koordinat ke dimensi asli gambar.
- **Aturan Hitungan Kelas:** Apabila `pallet` ada pada `class_names`, metrik `pallet_count`, `avg_confidence`, dan `occupancy_pct` wajib hanya menghitung deteksi kelas `pallet` (mengecualikan `ground`).
- **Validasi & Keamanan:** Tolak upload kosong, gambar korup, atau threshold di luar rentang dengan HTTP `422`. Proses gambar hanya di memori (`io.BytesIO`).
- **Pengujian:** Setiap perubahan pada `backend/app/` wajib lulus `.\backend\.venv\Scripts\python.exe -m pytest backend\tests -v`.
