# Troubleshooting — Warehouse Pallet Detector

| Symptom | Root Cause | Resolution & Verification |
|---|---|---|
| Only floor/lower pallets are detected | Floor-level training viewpoint bias and small/occluded upper-rack pallets at `640x640` under `conf=0.25`. | Lower **Confidence Threshold** slider to `0.10–0.15` and inspect `reports/recall_by_size.csv` and `assets/examples/test_worst_cases.png`. |
| `pallet_detector.onnx` fails to load | File is still a ~130-byte Git LFS pointer. | Run `git lfs install` and `git lfs pull`; verify size is ~10.38 MB. |
| Frontend displays `API OFFLINE` | Backend is not running on port `8000` or Vite port is outside CORS `5173–5177`. | Start via `.\scripts\run_dev.ps1` and check `http://localhost:8000/health`. |
| PowerShell blocks `Activate.ps1` | Windows ExecutionPolicy restriction. | Invoke `.\backend\.venv\Scripts\python.exe` directly (handled by `scripts/run_dev.ps1`). |
| `BlockingPortal` warning in `pytest` | Internal `starlette`/`anyio` deprecation notice. | Safe to ignore as long as all `6/6` tests report `PASSED`. |
