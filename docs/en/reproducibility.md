# Reproducibility, Backup & Disaster Recovery — Warehouse Pallet Detector

## 1. Zero-Training Inference Reproduction (Windows PowerShell)
```powershell
git lfs install
git clone https://github.com/MENSTRUE/warehouse-pallet-detector.git
cd warehouse-pallet-detector
git lfs pull

# Verify model artifact SHA-256 hashes
Get-FileHash models\pallet_detector.onnx, models\yolo11n_best.pt, models\yolov8n_best.pt -Algorithm SHA256 | Format-Table -AutoSize

# Backend Setup & Automated Tests (6/6)
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

# Frontend Setup & Production Build
cd frontend
npm install
npm run build
cd ..

# Launch Application
.\scripts\run_dev.ps1
```

## 2. Full Experiment Reproduction
- Re-acquire the Roboflow *Pallet Detection* (v1i YOLOv8) dataset using `reports/dataset_audit.json`.
- Execute `notebooks/day57_warehouse_pallet_detector.ipynb` matching `reports/experiment_config.json`, `reports/yolov8n_args.yaml`, and `reports/yolo11n_args.yaml`.

## 3. Backup & Disaster Recovery
- **Code, Reports & `.pt` Checkpoints:** Versioned on GitHub (`https://github.com/MENSTRUE/warehouse-pallet-detector.git`).
- **ONNX Model (`~10.38 MB`):** Stored in **Git LFS**. Retain an offline archive of `models/` and `reports/artifact_manifest.json` to guard against Git LFS bandwidth quotas.
- **Full Recovery:** Fresh `git clone` -> `git lfs pull` -> verify hashes against `reports/artifact_manifest.json` -> rebuild `backend\.venv` and `frontend\node_modules` -> confirm `6/6 pytest` and `npm run build` pass.
