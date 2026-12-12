# Reproducibility, Backup & Disaster Recovery — Warehouse Pallet Detector

## 1. Reproduksi Inferensi Tanpa Training Ulang (Windows PowerShell)
```powershell
git lfs install
git clone https://github.com/MENSTRUE/warehouse-pallet-detector.git
cd warehouse-pallet-detector
git lfs pull

# Verifikasi checksum artefak model
Get-FileHash models\pallet_detector.onnx, models\yolo11n_best.pt, models\yolov8n_best.pt -Algorithm SHA256 | Format-Table -AutoSize

# Setup Backend & Uji Pytest (6/6)
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

# Setup Frontend & Build
cd frontend
npm install
npm run build
cd ..

# Jalankan Aplikasi
.\scripts\run_dev.ps1
```

## 2. Reproduksi Eksperimen dari Awal
- Unduh dataset *Pallet Detection* (Roboflow v1i YOLOv8) berdasarkan `reports/dataset_audit.json`.
- Jalankan `notebooks/day57_warehouse_pallet_detector.ipynb` dengan konfigurasi pada `reports/experiment_config.json`, `reports/yolov8n_args.yaml`, dan `reports/yolo11n_args.yaml`.

## 3. Strategi Backup & Disaster Recovery
- **Kode, Laporan & Checkpoint `.pt`:** Tersimpan di GitHub (`https://github.com/MENSTRUE/warehouse-pallet-detector.git`).
- **Model ONNX (`~10.38 MB`):** Tersimpan di **Git LFS**. Simpan salinan cadangan lokal folder `models/` dan `reports/artifact_manifest.json` untuk pemulihan cepat jika kuota LFS habis.
- **Pemulihan Total:** Clone ulang repo -> `git lfs pull` -> cocokkan hash dengan `reports/artifact_manifest.json` -> buat ulang `backend\.venv` dan `frontend\node_modules` -> pastikan `6/6 pytest` dan `npm run build` lulus.
