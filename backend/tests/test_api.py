import io
import sys
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402


def _make_sample_png() -> bytes:
    img = Image.new("RGB", (640, 480), color=(90, 95, 105))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/health")
        assert resp.status_code == 200
        body = resp.json()
        assert body["onnx_loaded"] is True
        assert body["status"] == "ok"


def test_model_info_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/model-info")
        assert resp.status_code == 200
        body = resp.json()
        assert body["onnx_loaded"] is True
        assert len(body["class_names"]) >= 1


def test_detect_valid_image() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/detect",
            files={"file": ("warehouse_sample.png", _make_sample_png(), "image/png")},
            data={"conf_threshold": "0.25", "iou_threshold": "0.45", "dock_capacity": "6"},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["image_width"] == 640
        assert body["image_height"] == 480
        assert isinstance(body["pallet_count"], int)
        assert body["annotated_image_data_url"].startswith("data:image/png;base64,")


def test_detect_rejects_invalid_image() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/detect",
            files={"file": ("bad.txt", b"not-an-image-payload", "text/plain")},
        )
        assert resp.status_code == 422


def test_detect_rejects_invalid_thresholds() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/detect",
            files={"file": ("sample.png", _make_sample_png(), "image/png")},
            data={"conf_threshold": "1.50"},
        )
        assert resp.status_code == 422


def test_analytics_overview() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/analytics/overview")
        assert resp.status_code == 200
        body = resp.json()
        assert "csv_reports" in body
        assert "plots" in body
        assert "examples" in body
