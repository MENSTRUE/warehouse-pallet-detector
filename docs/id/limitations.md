# Keterbatasan & Batasan Klaim — Warehouse Pallet Detector

## 1. Mengapa Deteksi Dominan di Area Lantai / Bawah (Bukan Bug Koordinat)
Pada pengujian foto lorong gudang bertingkat, model mendeteksi palet secara akurat di area lantai bawah (disertai kotak `GROUND` yang tepat menempel di lantai), sementara palet di rak tingkat atas tidak ikut terdeteksi pada `conf_threshold = 0.25`. Penyebab utamanya adalah:
1. **Bias Sudut Pandang & Anotasi Dataset Latih:** Dataset *Pallet Detection* (Roboflow) didominasi foto kamera rendah/setinggi forklift yang berfokus pada palet di lantai (`ground`), bukan palet pada rak bertingkat tinggi.
2. **Resolusi Input `640x640` & *Occlusion* Objek Kecil:** Bahkan palet di lantai bawah pada foto lorong luas hanya menempati `0.12%–0.52%` luas frame. Palet di rak atas lebih kecil, lebih gelap, dan sebagian terhalang struktur besi rak sehingga skor *confidence*-nya berada di bawah `0.25` (rujuk metrik objek kecil pada [`reports/recall_by_size.csv`](../../reports/recall_by_size.csv)).
3. **Trade-Off Threshold di UI:** Menurunkan slider **Confidence Threshold** ke `0.10–0.15` dapat menangkap lebih banyak kandidat objek kecil, tetapi meningkatkan risiko *false positive*.

## 2. Keterbatasan Teknis Lainnya
- **Pengecualian Kelas `ground`:** Kelas `ground` tetap ditampilkan di overlay untuk konteks lantai, namun sengaja dikecualikan dari `pallet_count` dan `occupancy_pct`.
- **Single-Frame Only:** Belum mendukung pelacakan objek lintas frame video (RTSP/CCTV) atau penghitungan palet bertumpuk yang saling menutupi total.
- **Prototipe Lokal:** Belum dilengkapi autentikasi, penyimpanan basis data, atau uji beban produksi.

## 3. Batasan Klaim (*Claim Boundaries*)
- **Deteksi != Audit Stok Akurat 100%:** Hasil hitungan adalah estimasi visual berbasis kamera tunggal dan wajib diverifikasi operator untuk kebutuhan inventaris resmi.
- **Inferensi Sukses != Generalisasi Semua Gudang:** Perubahan pencahayaan, sudut kamera atas, atau jenis palet berbeda memerlukan *fine-tuning* tambahan.
