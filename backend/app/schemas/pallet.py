from typing import Any
from pydantic import BaseModel, Field


class DetectionItem(BaseModel):
    id: int
    class_id: int
    class_name: str
    confidence: float
    bbox_xyxy: list[float] = Field(..., min_length=4, max_length=4)
    width_px: float
    height_px: float
    area_pct: float


class DetectResponse(BaseModel):
    filename: str
    image_width: int
    image_height: int
    model_name: str
    conf_threshold: float
    iou_threshold: float
    dock_capacity: int
    pallet_count: int
    occupancy_pct: float
    dock_status: str
    avg_confidence: float
    max_confidence: float
    inference_ms: float
    detections: list[DetectionItem]
    annotated_image_data_url: str


class HealthResponse(BaseModel):
    status: str
    onnx_loaded: bool
    model_file: str | None
    champion_model: str
    input_size: list[int]
    class_names: list[str]
    available_checkpoints: list[str]


class ModelInfoResponse(BaseModel):
    onnx_loaded: bool
    model_file: str | None
    champion_model: str
    input_name: str | None
    input_shape: list[Any]
    output_shape: list[Any]
    class_names: list[str]
    available_checkpoints: list[str]
    metadata: dict[str, Any]
