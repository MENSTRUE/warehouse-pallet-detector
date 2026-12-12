# Models — Warehouse Pallet Detector (Day 57)

Direktori ini menyimpan model champion ONNX, checkpoint PyTorch pembanding, dan metadata model. **Folder ini tidak pernah di-ignore oleh Git.**

## Inventaris Artefak Model
| Berkas | Ukuran | Peran | Penyimpanan |
|---|---|---|---|
| `pallet_detector.onnx` | ~10.38 MB | Model champion **YOLO11n** diekspor ke ONNX untuk inferensi CPU lokal (`640x640`) | **Git LFS** |
| `yolo11n_best.pt` | ~5.38 MB | Checkpoint PyTorch terbaik **YOLO11n** | Git |
| `yolov8n_best.pt` | ~6.36 MB | Checkpoint PyTorch terbaik **YOLOv8n** (baseline pembanding) | Git |
| [`model_metadata.json`](model_metadata.json) | 0.4 KB | Metadata nama champion, kelas (`ground`, `pallet`), dan konfigurasi input | Git |

## Resep Inferensi Tanpa Training Ulang
1. Unduh file ONNX dengan `git lfs pull`.
2. Lakukan *letterbox resize* gambar RGB ke `640x640` (*padding* `(114, 114, 114)`), normalisasi `/ 255.0` menjadi `float32` `(1, 3, 640, 640)`.
3. Jalankan `onnxruntime.InferenceSession` (`CPUExecutionProvider`), lakukan *per-class NMS* (`conf_threshold=0.25`, `iou_threshold=0.45`), lalu kembalikan koordinat kotak ke ukuran gambar asli.
4. Hitung jumlah palet hanya pada kelas `pallet` (kecualikan `ground`).

## Verifikasi & Keterbatasan
- Validasi parity ekspor ONNX tercatat pada [`../reports/onnx_validation.json`](../reports/onnx_validation.json).
- Model dioptimalkan untuk palet pada sudut kamera lantai/dermaga; objek kecil dan terhalang di rak bertingkat atas dapat memiliki skor di bawah `0.25` pada resolusi `640x640`.
