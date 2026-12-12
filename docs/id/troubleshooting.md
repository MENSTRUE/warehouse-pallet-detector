# Troubleshooting — Warehouse Pallet Detector

| Gejala | Penyebab Utama | Solusi & Verifikasi |
|---|---|---|
| Hanya palet bagian bawah/lantai yang terdeteksi | Bias sudut pandang lantai pada data latih & palet rak atas terlalu kecil/terhalang di `640x640` untuk `conf=0.25`. | Coba turunkan slider **Confidence Threshold** ke `0.10–0.15`, dan cek `reports/recall_by_size.csv` serta `assets/examples/test_worst_cases.png`. |
| `pallet_detector.onnx` gagal dimuat | File masih berupa pointer teks Git LFS (~130 byte). | Jalankan `git lfs install` lalu `git lfs pull`; pastikan ukuran file ~10.38 MB. |
| Frontend menampilkan `API OFFLINE` | Backend belum berjalan di port `8000` atau port Vite di luar CORS `5173–5177`. | Jalankan `.\scripts\run_dev.ps1` dan cek `http://localhost:8000/health`. |
| PowerShell memblokir `Activate.ps1` | Kebijakan *ExecutionPolicy* Windows. | Jalankan Python langsung lewat `.\backend\.venv\Scripts\python.exe` (otomatis di `scripts/run_dev.ps1`). |
| Warning `BlockingPortal` saat menjalankan `pytest` | *Deprecation warning* internal antara `starlette` dan `anyio`. | Aman diabaikan selama seluruh `6/6` test berstatus `PASSED`. |
