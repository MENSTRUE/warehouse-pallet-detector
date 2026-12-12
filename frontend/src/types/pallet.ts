export interface HealthStatus {
  status: string;
  onnx_loaded: boolean;
  model_file: string | null;
  champion_model: string;
  input_size: number[];
  class_names: string[];
  available_checkpoints: string[];
}

export interface ModelInfo {
  onnx_loaded: boolean;
  model_file: string | null;
  champion_model: string;
  input_name: string | null;
  input_shape: Array<number | string>;
  output_shape: Array<number | string>;
  class_names: string[];
  available_checkpoints: string[];
  metadata: Record<string, unknown>;
}

export interface DetectionItem {
  id: number;
  class_id: number;
  class_name: string;
  confidence: number;
  bbox_xyxy: [number, number, number, number];
  width_px: number;
  height_px: number;
  area_pct: number;
}

export interface DetectResponse {
  filename: string;
  image_width: number;
  image_height: number;
  model_name: string;
  conf_threshold: number;
  iou_threshold: number;
  dock_capacity: number;
  pallet_count: number;
  occupancy_pct: number;
  dock_status: "EMPTY" | "OPTIMAL" | "HIGH_DENSITY" | "OVER_CAPACITY" | string;
  avg_confidence: number;
  max_confidence: number;
  inference_ms: number;
  detections: DetectionItem[];
  annotated_image_data_url: string;
}

export interface AnalyticsOverview {
  csv_reports: Record<string, Array<Record<string, unknown>>>;
  json_reports: Record<string, unknown>;
  plots: string[];
  examples: string[];
}

export interface SessionLogEntry {
  id: string;
  timestamp: string;
  filename: string;
  pallet_count: number;
  dock_status: string;
  avg_confidence: number;
  conf_threshold: number;
  inference_ms: number;
}
