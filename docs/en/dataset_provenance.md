# Dataset Card & Provenance — Warehouse Pallet Detector

## 1. Dataset Identity, Official Source & License
- **Dataset Name:** **Roboflow *"Pallet Detection"* (`v1i`, YOLOv8 format)**
- **Package Size:** `~0.15 GB` (`PACKAGE_CRC_PASS`, `0` integrity failures).
- **Official Source Portal:** [Roboflow Universe](https://universe.roboflow.com/) — search catalog [Pallet Detection Datasets](https://universe.roboflow.com/search?q=Pallet+Detection).
- **Workspace Slug & Exact License Verification Notice:** The exact Roboflow workspace slug and license string (e.g., CC BY 4.0 / MIT) are recorded in [`reports/dataset_audit.json`](../../reports/dataset_audit.json) and the opening cells of [`notebooks/day57_warehouse_pallet_detector.ipynb`](../../notebooks/day57_warehouse_pallet_detector.ipynb). Because that JSON file was not inspected line-by-line in this session, verify it directly before commercial redistribution.
- **Class Definitions:**
  - `pallet`: Target warehouse pallet objects counted toward **Pallets Detected** and **Dock Occupancy**.
  - `ground`: Floor/ground surface region providing spatial context (excluded from pallet counts in the application).

## 2. Quality & Anti-Leakage Audits
All notebook audit outputs are archived under `reports/` and `assets/`:
- **Dataset Audit:** [`reports/dataset_audit.json`](../../reports/dataset_audit.json)
- **Split Summary:** [`reports/split_summary.csv`](../../reports/split_summary.csv)
- **Leakage Audit:** [`reports/leakage_audit.json`](../../reports/leakage_audit.json)
- **Visual Overview & Samples:** [`assets/plots/01_dataset_overview.png`](../../assets/plots/01_dataset_overview.png) and [`assets/examples/ground_truth_samples.png`](../../assets/examples/ground_truth_samples.png)

## 3. Storage & Re-Acquisition
- Raw datasets are **excluded from Git** (per `AGENTS.md`, no root `datasets/` directory is permitted).
- To re-acquire: open [Roboflow Universe](https://universe.roboflow.com/search?q=Pallet+Detection), match the dataset identifier in [`reports/dataset_audit.json`](../../reports/dataset_audit.json), and export in **YOLOv8** format.
