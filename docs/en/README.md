# English Documentation — Warehouse Pallet Detector (Day 57)

Welcome to the complete technical documentation for **Warehouse Pallet Detector (PalletVision AI)** (*100 Days of Projects — Day 57*). All content is grounded in direct auditing of code, model artifacts, and experiment reports in `https://github.com/MENSTRUE/warehouse-pallet-detector.git`.

## Reading Map
1. **[Dataset Provenance & Card](dataset_provenance.md)** — Roboflow *"Pallet Detection"* v1i YOLOv8 source, `pallet`/`ground` classes, and data audits.
2. **[Methodology](methodology.md)** — YOLOv8n vs YOLO11n detection, `640x640` letterbox preprocessing, and NMS.
3. **[Experiments](experiments.md)** — YOLOv8n vs YOLO11n comparison and champion selection.
4. **[Model Card](model_card.md)** — Intended use, ONNX I/O contract, viewpoint bias, and restrictions.
5. **[Evaluation](evaluation.md)** — Held-out test metrics, recall by size, count error by density, and external evaluation.
6. **[Architecture](architecture.md)** — FastAPI + ONNX Runtime backend and React frontend design.
7. **[Reproducibility & Recovery](reproducibility.md)** — Local setup, Git LFS, backup, and disaster recovery.
8. **[Deployment](deployment.md)** — `.env` configuration, security posture, and production readiness checklist.
9. **[Limitations](limitations.md)** — Why detections concentrate on floor/lower pallets, upper-rack small objects, and claim boundaries.
10. **[Troubleshooting](troubleshooting.md)** — Common issues (Git LFS, upper-rack threshold, CORS, PowerShell).

> Indonesian version: [`docs/id/README.md`](../id/README.md) | Main entry point: [`README.md`](../../README.md)
