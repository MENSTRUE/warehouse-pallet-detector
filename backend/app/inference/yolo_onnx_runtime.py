import base64
import io
import json
import time
from pathlib import Path
from typing import Any

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw, ImageFont

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger("yolo_onnx_runtime")


def _compute_iou(box: np.ndarray, boxes: np.ndarray) -> np.ndarray:
    x1 = np.maximum(box[0], boxes[:, 0])
    y1 = np.maximum(box[1], boxes[:, 1])
    x2 = np.minimum(box[2], boxes[:, 2])
    y2 = np.minimum(box[3], boxes[:, 3])
    inter = np.maximum(0.0, x2 - x1) * np.maximum(0.0, y2 - y1)
    area_a = np.maximum(0.0, box[2] - box[0]) * np.maximum(0.0, box[3] - box[1])
    area_b = np.maximum(0.0, boxes[:, 2] - boxes[:, 0]) * np.maximum(0.0, boxes[:, 3] - boxes[:, 1])
    return inter / (area_a + area_b - inter + 1e-7)


def _nms(boxes: np.ndarray, scores: np.ndarray, iou_threshold: float) -> list[int]:
    if len(boxes) == 0:
        return []
    order = np.argsort(scores)[::-1]
    keep: list[int] = []
    while order.size > 0:
        i = int(order[0])
        keep.append(i)
        if order.size == 1:
            break
        ious = _compute_iou(boxes[i], boxes[order[1:]])
        inds = np.where(ious <= iou_threshold)[0]
        order = order[inds + 1]
    return keep


class YoloOnnxRuntime:
    def __init__(self) -> None:
        self.session: ort.InferenceSession | None = None
        self.input_name: str | None = None
        self.input_shape: list[Any] = []
        self.output_shape: list[Any] = []
        self.input_h: int = 640
        self.input_w: int = 640
        self.model_file: str | None = None
        self.metadata: dict[str, Any] = {}
        self.class_names: list[str] = ["pallet"]
        self.champion_model: str = "pallet_detector.onnx"
        self.available_checkpoints: list[str] = []

    def load(self) -> None:
        model_dir = settings.model_path
        if not model_dir.exists():
            logger.warning("Model directory not found: %s", model_dir)
            return

        self.available_checkpoints = sorted(
            [p.name for p in model_dir.iterdir() if p.is_file() and p.suffix in {".onnx", ".pt"}]
        )

        meta_file = model_dir / "model_metadata.json"
        if meta_file.exists():
            try:
                self.metadata = json.loads(meta_file.read_text(encoding="utf-8"))
                self._parse_metadata(self.metadata)
            except Exception as exc:
                logger.warning("Failed to parse model_metadata.json: %s", exc)

        onnx_candidates = [model_dir / "pallet_detector.onnx"] + sorted(model_dir.glob("*.onnx"))
        onnx_path = next((p for p in onnx_candidates if p.exists() and p.stat().st_size > 1024), None)

        if onnx_path is None:
            logger.warning("No valid ONNX model found in %s", model_dir)
            return

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        inp = self.session.get_inputs()[0]
        out = self.session.get_outputs()[0]
        self.input_name = inp.name
        self.input_shape = list(inp.shape)
        self.output_shape = list(out.shape)
        self.model_file = onnx_path.name

        if len(inp.shape) == 4:
            if isinstance(inp.shape[2], int) and inp.shape[2] > 0:
                self.input_h = int(inp.shape[2])
            if isinstance(inp.shape[3], int) and inp.shape[3] > 0:
                self.input_w = int(inp.shape[3])

        logger.info(
            "Loaded ONNX model %s | input=%s %s | output=%s | classes=%s",
            self.model_file,
            self.input_name,
            self.input_shape,
            self.output_shape,
            self.class_names,
        )

    def _parse_metadata(self, meta: dict[str, Any]) -> None:
        for key in ("champion_model", "champion", "selected_model", "model_name", "architecture"):
            val = meta.get(key)
            if isinstance(val, str) and val.strip():
                self.champion_model = val.strip()
                break

        names = meta.get("class_names") or meta.get("names") or meta.get("classes")
        if isinstance(names, dict):
            self.class_names = [str(v) for _, v in sorted(names.items(), key=lambda kv: int(kv[0]))]
        elif isinstance(names, list) and names:
            self.class_names = [str(x) for x in names]

    def _letterbox(self, img: Image.Image) -> tuple[np.ndarray, float, float, float]:
        orig_w, orig_h = img.size
        scale = min(self.input_w / orig_w, self.input_h / orig_h)
        new_w = int(round(orig_w * scale))
        new_h = int(round(orig_h * scale))
        resized = img.resize((new_w, new_h), Image.Resampling.BILINEAR)

        pad_x = (self.input_w - new_w) / 2.0
        pad_y = (self.input_h - new_h) / 2.0
        canvas = Image.new("RGB", (self.input_w, self.input_h), (114, 114, 114))
        canvas.paste(resized, (int(round(pad_x)), int(round(pad_y))))

        arr = np.asarray(canvas, dtype=np.float32) / 255.0
        chw = np.transpose(arr, (2, 0, 1))[None, ...]
        return np.ascontiguousarray(chw, dtype=np.float32), scale, pad_x, pad_y

    def _decode_outputs(
        self,
        raw_out: np.ndarray,
        orig_w: int,
        orig_h: int,
        scale: float,
        pad_x: float,
        pad_y: float,
        conf_threshold: float,
        iou_threshold: float,
    ) -> list[dict[str, Any]]:
        out = np.asarray(raw_out, dtype=np.float32)
        if out.ndim == 3:
            out = out[0]

        boxes_xyxy: np.ndarray
        scores: np.ndarray
        class_ids: np.ndarray

        # Case A: End-to-end NMS ONNX output (N, 6) -> [x1, y1, x2, y2, conf, cls]
        if out.ndim == 2 and out.shape[1] == 6 and out.shape[0] <= 1000:
            mask = out[:, 4] >= conf_threshold
            filt = out[mask]
            if len(filt) == 0:
                return []
            boxes_xyxy = filt[:, :4].copy()
            scores = filt[:, 4].copy()
            class_ids = filt[:, 5].astype(np.int32)
        else:
            # Case B: Standard Ultralytics YOLOv8/YOLO11 (4 + C, N) or (N, 4 + C)
            if out.shape[0] < out.shape[1]:
                preds = out.T
            else:
                preds = out

            if preds.shape[1] < 5:
                return []

            xywh = preds[:, :4]
            cls_scores = preds[:, 4:]
            class_ids = np.argmax(cls_scores, axis=1).astype(np.int32)
            scores = cls_scores[np.arange(len(preds)), class_ids]

            mask = scores >= conf_threshold
            if not np.any(mask):
                return []

            xywh = xywh[mask]
            scores = scores[mask]
            class_ids = class_ids[mask]

            # Auto-detect normalized coordinates if <= 2.0
            if float(np.max(xywh)) <= 2.0:
                xywh = xywh.copy()
                xywh[:, [0, 2]] *= self.input_w
                xywh[:, [1, 3]] *= self.input_h

            x1 = xywh[:, 0] - xywh[:, 2] / 2.0
            y1 = xywh[:, 1] - xywh[:, 3] / 2.0
            x2 = xywh[:, 0] + xywh[:, 2] / 2.0
            y2 = xywh[:, 1] + xywh[:, 3] / 2.0
            boxes_xyxy = np.stack([x1, y1, x2, y2], axis=1)

            # Per-class NMS
            kept_indices: list[int] = []
            for cid in np.unique(class_ids):
                c_idx = np.where(class_ids == cid)[0]
                c_keep = _nms(boxes_xyxy[c_idx], scores[c_idx], iou_threshold)
                kept_indices.extend([int(c_idx[k]) for k in c_keep])

            kept_indices.sort(key=lambda idx: float(scores[idx]), reverse=True)
            boxes_xyxy = boxes_xyxy[kept_indices]
            scores = scores[kept_indices]
            class_ids = class_ids[kept_indices]

        # Undo letterbox padding & scaling
        boxes_xyxy[:, [0, 2]] = (boxes_xyxy[:, [0, 2]] - pad_x) / scale
        boxes_xyxy[:, [1, 3]] = (boxes_xyxy[:, [1, 3]] - pad_y) / scale
        boxes_xyxy[:, [0, 2]] = np.clip(boxes_xyxy[:, [0, 2]], 0.0, float(orig_w))
        boxes_xyxy[:, [1, 3]] = np.clip(boxes_xyxy[:, [1, 3]], 0.0, float(orig_h))

        img_area = float(max(1, orig_w * orig_h))
        detections: list[dict[str, Any]] = []
        for idx, (box, conf, cid) in enumerate(zip(boxes_xyxy, scores, class_ids), start=1):
            bx1, by1, bx2, by2 = [float(v) for v in box]
            bw = max(0.0, bx2 - bx1)
            bh = max(0.0, by2 - by1)
            if bw < 2.0 or bh < 2.0:
                continue
            cname = self.class_names[cid] if 0 <= cid < len(self.class_names) else f"class_{cid}"
            detections.append(
                {
                    "id": idx,
                    "class_id": int(cid),
                    "class_name": cname,
                    "confidence": round(float(conf), 4),
                    "bbox_xyxy": [round(bx1, 1), round(by1, 1), round(bx2, 1), round(by2, 1)],
                    "width_px": round(bw, 1),
                    "height_px": round(bh, 1),
                    "area_pct": round((bw * bh) / img_area * 100.0, 2),
                }
            )
        return detections

    def _render_overlay(self, img: Image.Image, detections: list[dict[str, Any]]) -> str:
        canvas = img.copy().convert("RGB")
        draw = ImageDraw.Draw(canvas)
        orig_w, orig_h = canvas.size
        stroke = max(2, int(round(min(orig_w, orig_h) / 220)))
        font = ImageFont.load_default()

        palette = [
            (245, 158, 11),  # amber-500
            (16, 185, 129),  # emerald-500
            (56, 189, 248),  # sky-400
            (244, 63, 94),   # rose-500
        ]

        for det in detections:
            x1, y1, x2, y2 = det["bbox_xyxy"]
            color = palette[det["class_id"] % len(palette)]
            draw.rectangle([x1, y1, x2, y2], outline=color, width=stroke)

            label = f"#{det['id']} {det['class_name'].upper()} {det['confidence'] * 100:.1f}%"
            bbox = draw.textbbox((0, 0), label, font=font)
            tw = bbox[2] - bbox[0]
            th = bbox[3] - bbox[1]
            pad = 4
            ly1 = max(0.0, y1 - th - pad * 2)
            ly2 = ly1 + th + pad * 2
            lx2 = min(float(orig_w), x1 + tw + pad * 2)
            draw.rectangle([x1, ly1, lx2, ly2], fill=color)
            draw.text((x1 + pad, ly1 + pad), label, fill=(10, 15, 25), font=font)

        buf = io.BytesIO()
        canvas.save(buf, format="PNG", optimize=True)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        return f"data:image/png;base64,{b64}"

    def detect(
        self,
        image_bytes: bytes,
        filename: str,
        conf_threshold: float = 0.25,
        iou_threshold: float = 0.45,
        dock_capacity: int = 6,
    ) -> dict[str, Any]:
        if self.session is None or self.input_name is None:
            raise RuntimeError("ONNX model is not loaded. Verify models/pallet_detector.onnx exists.")

        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        orig_w, orig_h = img.size

        t0 = time.perf_counter()
        inp_tensor, scale, pad_x, pad_y = self._letterbox(img)
        raw_out = self.session.run(None, {self.input_name: inp_tensor})[0]
        detections = self._decode_outputs(
            raw_out=raw_out,
            orig_w=orig_w,
            orig_h=orig_h,
            scale=scale,
            pad_x=pad_x,
            pad_y=pad_y,
            conf_threshold=conf_threshold,
            iou_threshold=iou_threshold,
        )
        inference_ms = (time.perf_counter() - t0) * 1000.0

        has_pallet_class = any("pallet" in c.lower() for c in self.class_names)
        pallet_dets = [d for d in detections if "pallet" in d["class_name"].lower()]
        count = len(pallet_dets) if has_pallet_class else len(detections)
        confs = [d["confidence"] for d in (pallet_dets if has_pallet_class else detections)]
        avg_conf = round(float(np.mean(confs)), 4) if confs else 0.0
        max_conf = round(float(np.max(confs)), 4) if confs else 0.0
        occupancy_pct = round(min(100.0, (count / max(1, dock_capacity)) * 100.0), 1)

        if count == 0:
            dock_status = "EMPTY"
        elif count > dock_capacity:
            dock_status = "OVER_CAPACITY"
        elif occupancy_pct >= 75.0:
            dock_status = "HIGH_DENSITY"
        else:
            dock_status = "OPTIMAL"

        overlay_url = self._render_overlay(img, detections)

        return {
            "filename": filename,
            "image_width": orig_w,
            "image_height": orig_h,
            "model_name": self.champion_model,
            "conf_threshold": conf_threshold,
            "iou_threshold": iou_threshold,
            "dock_capacity": dock_capacity,
            "pallet_count": count,
            "occupancy_pct": occupancy_pct,
            "dock_status": dock_status,
            "avg_confidence": avg_conf,
            "max_confidence": max_conf,
            "inference_ms": round(inference_ms, 2),
            "detections": detections,
            "annotated_image_data_url": overlay_url,
        }


runtime = YoloOnnxRuntime()
