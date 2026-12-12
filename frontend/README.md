# Frontend — PalletVision AI Console (Day 57)

Konsol operasional deteksi palet gudang berbasis **React 18 + TypeScript (strict) + Vite 6 + Tailwind CSS + Recharts + Lucide Icons**.

## Fitur Utama (`src/pages/PalletDetectorConsole.tsx`)
1. **Pallet Inspector:** Unggah drag-and-drop foto gudang, slider live **Confidence Threshold** (`0.05–0.95`), **NMS IoU Threshold** (`0.10–0.90`), dan **Dock Capacity Limit** (`1–30`), 4 kartu KPI (*Pallets Detected*, *Dock Status*, *Avg Confidence*, *Dock Occupancy*), perbandingan *Original* vs *YOLO ONNX Bounding Box Overlay* (klik untuk modal zoom), tabel koordinat deteksi + *Frame Area %*, serta **Session Log** dengan **Export CSV**.
2. **YOLOv8n vs YOLO11n:** Kartu status ONNX & checkpoint, grafik batang perbandingan validasi (`reports/validation_comparison.csv`), kurva belajar mAP50 per epoch (`yolov8n_results.csv` vs `yolo11n_results.csv`), dan inspektor tabel untuk seluruh berkas `reports/*.csv`.
3. **Plots & Evidence:** Galeri 11 grafik evaluasi (`assets/plots/`) dan 4 gambar contoh prediksi/error (`assets/examples/`) dengan lightbox zoom.

## Setup & Build (PowerShell)
```powershell
cd frontend
npm install
npm run build   # Terverifikasi: tsc -b && vite build (1995 modul, 0 error, 2.69s)
npm run dev     # Berjalan di http://localhost:5173
```

## Keterbatasan UX Saat Ini
- Belum ada *toggle* untuk menyembunyikan bounding box kelas `GROUND` dari overlay (meski hitungan palet sudah mengecualikan `GROUND`).
- Log sesi disimpan sementara di *React state* (ekspor ke CSV untuk menyimpan permanen).
