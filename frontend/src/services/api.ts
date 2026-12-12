import type { AnalyticsOverview, DetectResponse, HealthStatus, ModelInfo } from "../types/pallet";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:8000";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse<HealthStatus>(res);
}

export async function fetchModelInfo(): Promise<ModelInfo> {
  const res = await fetch(`${API_BASE}/api/v1/model-info`);
  return handleResponse<ModelInfo>(res);
}

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const res = await fetch(`${API_BASE}/api/v1/analytics/overview`);
  return handleResponse<AnalyticsOverview>(res);
}

export async function runPalletDetection(
  file: File,
  confThreshold: number,
  iouThreshold: number,
  dockCapacity: number
): Promise<DetectResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("conf_threshold", confThreshold.toFixed(2));
  form.append("iou_threshold", iouThreshold.toFixed(2));
  form.append("dock_capacity", String(dockCapacity));

  const res = await fetch(`${API_BASE}/api/v1/detect`, {
    method: "POST",
    body: form,
  });
  return handleResponse<DetectResponse>(res);
}
