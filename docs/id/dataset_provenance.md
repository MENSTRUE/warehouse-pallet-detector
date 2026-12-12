# Dataset Card & Provenance — Warehouse Pallet Detector

## 1. Identitas, Sumber Resmi & Lisensi
- **Nama Dataset:** **Roboflow *"Pallet Detection"* (`v1i`, format YOLOv8)**
- **Ukuran Paket:** `~0.15 GB` (`PACKAGE_CRC_PASS`, `0` kesalahan integritas).
- **Portal Sumber Resmi:** [Roboflow Universe](https://universe.roboflow.com/) — katalog pencarian [Pallet Detection Datasets](https://universe.roboflow.com/search?q=Pallet+Detection).
- **Status Verifikasi Slug Workspace & Lisensi Eksak:** Slug workspace Roboflow spesifik dan jenis lisensi (mis. CC BY 4.0 / MIT) yang tertera pada unduhan asli tercatat di [`reports/dataset_audit.json`](../../reports/dataset_audit.json) dan sel awal [`notebooks/day57_warehouse_pallet_detector.ipynb`](../../notebooks/day57_warehouse_pallet_detector.ipynb). Karena isi berkas JSON tersebut belum dibaca baris-per-baris pada sesi ini, pengguna wajib memverifikasinya langsung sebelum penggunaan komersial.
- **Definisi Kelas:**
  - `pallet`: Objek palet gudang yang menjadi target deteksi dan penghitungan utama.
  - `ground`: Area lantai/permukaan dasar gudang sebagai konteks spasial (dikecualikan dari hitungan jumlah palet di aplikasi).

## 2. Audit Kualitas & Pencegahan Leakage
Seluruh hasil audit dataset dari notebook tersimpan di:
- **Audit Dataset:** [`reports/dataset_audit.json`](../../reports/dataset_audit.json)
- **Distribusi Split:** [`reports/split_summary.csv`](../../reports/split_summary.csv)
- **Audit Kebocoran Data:** [`reports/leakage_audit.json`](../../reports/leakage_audit.json)
- **Visual Dataset & Sampel Ground Truth:** [`assets/plots/01_dataset_overview.png`](../../assets/plots/01_dataset_overview.png) dan [`assets/examples/ground_truth_samples.png`](../../assets/examples/ground_truth_samples.png)

## 3. Penyimpanan & Cara Memperoleh Kembali
- Dataset mentah **tidak disimpan di Git** (sesuai kebijakan `AGENTS.md`: dilarang membuat folder `datasets/` di root).
- Untuk memperoleh ulang: buka portal [Roboflow Universe](https://universe.roboflow.com/search?q=Pallet+Detection), cocokkan nama proyek/versi dengan [`reports/dataset_audit.json`](../../reports/dataset_audit.json), lalu ekspor ulang dalam format **YOLOv8**.
