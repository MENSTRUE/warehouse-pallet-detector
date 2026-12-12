# Limitations & Claim Boundaries — Warehouse Pallet Detector

## 1. Why Detections Concentrate on Floor / Lower Pallets (Not a Coordinate Bug)
When inspecting multi-tier warehouse aisle photos, the model accurately localizes floor-level pallets (along with a tightly aligned `GROUND` box) while missing pallets stacked on upper racks at the default `conf_threshold = 0.25`. This reflects three underlying data and resolution factors:
1. **Training Dataset Viewpoint & Annotation Bias:** The Roboflow *Pallet Detection* dataset is dominated by low/forklift-height camera viewpoints emphasizing floor-level pallets (`ground`), rather than elevated multi-tier racking.
2. **`640x640` Input Resolution & Small-Object Occlusion:** Even floor-level pallets in wide aisle shots occupy only `0.12%–0.52%` of the frame area. Upper-rack pallets are smaller, dimmer, and partially occluded by steel rack beams, pushing confidence below `0.25` (see [`reports/recall_by_size.csv`](../../reports/recall_by_size.csv)).
3. **UI Threshold Trade-Off:** Lowering the **Confidence Threshold** slider to `0.10–0.15` surfaces more small-object candidates at the cost of increased false positives.

## 2. Additional Technical Limitations
- **`ground` Class Exclusion:** The `ground` box remains visible in the overlay for floor context but is intentionally excluded from `pallet_count` and `occupancy_pct`.
- **Single-Frame Scope:** No multi-frame video tracking (RTSP/CCTV) or occluded double-deep stack counting.
- **Local Prototype:** Lacks authentication, persistent storage, and production load testing.

## 3. Claim Boundaries
- **Detection != 100% Inventory Accuracy:** Counts represent single-camera visual estimates requiring human verification for formal inventory records.
- **Inference Success != Cross-Warehouse Generalization:** Distinct lighting, overhead camera angles, or pallet types require domain-specific fine-tuning.
