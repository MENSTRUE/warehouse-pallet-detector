from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.inference.yolo_onnx_runtime import runtime
from app.schemas.pallet import DetectResponse, ModelInfoResponse
from app.services.pallet_service import pallet_service

router = APIRouter(prefix="/api/v1", tags=["pallet"])


@router.get("/model-info", response_model=ModelInfoResponse)
def get_model_info() -> dict:
    return pallet_service.get_model_info()


@router.post("/detect", response_model=DetectResponse)
async def detect_pallets(
    file: UploadFile = File(...),
    conf_threshold: float = Form(0.25),
    iou_threshold: float = Form(0.45),
    dock_capacity: int = Form(6),
) -> dict:
    if not (0.01 <= conf_threshold <= 0.99):
        raise HTTPException(status_code=422, detail="conf_threshold must be between 0.01 and 0.99.")
    if not (0.05 <= iou_threshold <= 0.99):
        raise HTTPException(status_code=422, detail="iou_threshold must be between 0.05 and 0.99.")
    if not (1 <= dock_capacity <= 100):
        raise HTTPException(status_code=422, detail="dock_capacity must be between 1 and 100.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=422, detail="Uploaded file is empty.")

    try:
        return runtime.detect(
            image_bytes=raw_bytes,
            filename=file.filename or "upload.jpg",
            conf_threshold=conf_threshold,
            iou_threshold=iou_threshold,
            dock_capacity=dock_capacity,
        )
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=422, detail="Uploaded file is not a valid image.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/analytics/overview")
def get_analytics_overview() -> dict:
    return pallet_service.get_analytics_overview()
