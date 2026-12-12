# frontend/AGENTS.md — Warehouse Pallet Detector

Aturan khusus pengembangan frontend React + TypeScript (`frontend/`):
- **Integrasi Nyata:** Dilarang menggunakan data deteksi *mock*; seluruh status, info model, hasil deteksi, grafik benchmark, dan galeri bukti wajib diambil dari `API_BASE` (`VITE_API_BASE_URL` / `http://localhost:8000`).
- **Kualitas UI & Tanpa Emoji:** Pertahankan tampilan konsol operasional yang bersih tanpa emoji di seluruh komponen dan teks UI.
- **Type Safety & Build:** Pertahankan `strict: true` pada `tsconfig.json`. Setiap perubahan wajib lolos `npm run build` (`tsc -b && vite build`) tanpa error.
