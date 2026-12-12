import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Box,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Layers,
  ScanSearch,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { API_BASE, fetchAnalyticsOverview, fetchHealth, fetchModelInfo, runPalletDetection } from "../services/api";
import type { AnalyticsOverview, DetectResponse, HealthStatus, ModelInfo, SessionLogEntry } from "../types/pallet";

type ActiveTab = "inspector" | "benchmark" | "evidence";

function toNumeric(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "OVER_CAPACITY":
      return "border-rose-500/40 bg-rose-500/15 text-rose-300";
    case "HIGH_DENSITY":
      return "border-amber-500/40 bg-amber-500/15 text-amber-300";
    case "OPTIMAL":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
    default:
      return "border-slate-600/50 bg-slate-700/30 text-slate-300";
  }
}

export const PalletDetectorConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("inspector");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [apiOffline, setApiOffline] = useState(false);

  // Inspector state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confThreshold, setConfThreshold] = useState<number>(0.25);
  const [iouThreshold, setIouThreshold] = useState<number>(0.45);
  const [dockCapacity, setDockCapacity] = useState<number>(6);
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [sessionLogs, setSessionLogs] = useState<SessionLogEntry[]>([]);

  // Benchmark & Evidence state
  const [selectedCsv, setSelectedCsv] = useState<string>("");
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchHealth(), fetchModelInfo(), fetchAnalyticsOverview()])
      .then(([h, m, a]) => {
        if (!active) return;
        setHealth(h);
        setModelInfo(m);
        setAnalytics(a);
        setApiOffline(false);
        const csvKeys = Object.keys(a.csv_reports);
        if (csvKeys.length > 0) {
          setSelectedCsv(
            csvKeys.includes("validation_comparison.csv") ? "validation_comparison.csv" : csvKeys[0]
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setApiOffline(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMsg(null);
  };

  const handleDetect = async () => {
    if (!selectedFile) {
      setErrorMsg("Select a warehouse image first before running pallet detection.");
      return;
    }
    setIsDetecting(true);
    setErrorMsg(null);
    try {
      const res = await runPalletDetection(selectedFile, confThreshold, iouThreshold, dockCapacity);
      setResult(res);
      const entry: SessionLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        filename: res.filename,
        pallet_count: res.pallet_count,
        dock_status: res.dock_status,
        avg_confidence: res.avg_confidence,
        conf_threshold: res.conf_threshold,
        inference_ms: res.inference_ms,
      };
      setSessionLogs((prev) => [entry, ...prev].slice(0, 50));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Detection request failed.");
    } finally {
      setIsDetecting(false);
    }
  };

  const exportSessionCsv = () => {
    if (sessionLogs.length === 0) return;
    const headers = [
      "timestamp",
      "filename",
      "pallet_count",
      "dock_status",
      "avg_confidence",
      "conf_threshold",
      "inference_ms",
    ];
    const rows = sessionLogs.map((r) =>
      [
        r.timestamp,
        `"${r.filename.replace(/"/g, '""')}"`,
        r.pallet_count,
        r.dock_status,
        r.avg_confidence,
        r.conf_threshold,
        r.inference_ms,
      ].join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "day57_pallet_session_log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Build YOLOv8n vs YOLO11n epoch learning curve data from reports
  const trainingCurveData = useMemo(() => {
    if (!analytics) return [];
    const v8 = analytics.csv_reports["yolov8n_results.csv"] || [];
    const v11 = analytics.csv_reports["yolo11n_results.csv"] || [];
    const maxLen = Math.max(v8.length, v11.length);
    if (maxLen === 0) return [];

    const findMapKey = (row: Record<string, unknown> | undefined) => {
      if (!row) return null;
      return (
        Object.keys(row).find((k) => k.toLowerCase().includes("map50(b)")) ||
        Object.keys(row).find((k) => k.toLowerCase().includes("map50")) ||
        null
      );
    };

    const k8 = findMapKey(v8[0]);
    const k11 = findMapKey(v11[0]);
    const points: Array<{ epoch: number; yolov8n: number | null; yolo11n: number | null }> = [];
    for (let i = 0; i < maxLen; i++) {
      const ep = toNumeric(v8[i]?.epoch ?? v11[i]?.epoch) ?? i + 1;
      points.push({
        epoch: ep,
        yolov8n: k8 && v8[i] ? toNumeric(v8[i][k8]) : null,
        yolo11n: k11 && v11[i] ? toNumeric(v11[i][k11]) : null,
      });
    }
    return points;
  }, [analytics]);

  // Build validation comparison bar chart data
  const validationBarData = useMemo(() => {
    if (!analytics) return [];
    const rows = analytics.csv_reports["validation_comparison.csv"] || [];
    if (rows.length === 0) return [];

    const keys = Object.keys(rows[0]);
    const modelKey = keys.find((k) => k.toLowerCase().includes("model") || k.toLowerCase().includes("name")) || keys[0];
    const metricKeys = keys.filter((k) => {
      const kl = k.toLowerCase();
      return (
        kl.includes("map50") ||
        kl.includes("precision") ||
        kl.includes("recall") ||
        kl === "f1"
      );
    });

    return rows.map((row) => {
      const item: Record<string, string | number> = {
        model: String(row[modelKey] ?? "model"),
      };
      metricKeys.slice(0, 4).forEach((mk) => {
        const val = toNumeric(row[mk]);
        if (val !== null) item[mk] = Number(val.toFixed(4));
      });
      return item;
    });
  }, [analytics]);

  const validationMetricKeys = useMemo(() => {
    if (validationBarData.length === 0) return [];
    return Object.keys(validationBarData[0]).filter((k) => k !== "model");
  }, [validationBarData]);

  const totalAssetsCount = (analytics?.plots.length ?? 0) + (analytics?.examples.length ?? 0);
  const activeCsvRows = analytics && selectedCsv ? analytics.csv_reports[selectedCsv] || [] : [];
  const activeCsvColumns = activeCsvRows.length > 0 ? Object.keys(activeCsvRows[0]) : [];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b111d]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 font-mono text-sm font-bold text-amber-400">
              57
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-base font-semibold tracking-tight text-white">PalletVision AI</h1>
                <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  {health?.champion_model || "YOLO ONNX"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Warehouse Pallet Detection, Count & Dock Density Console
              </p>
            </div>
          </div>

          {/* Center Tabs */}
          <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0f1625] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("inspector")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === "inspector"
                  ? "bg-slate-800 text-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ScanSearch className="h-3.5 w-3.5" />
              Pallet Inspector
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("benchmark")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === "benchmark"
                  ? "bg-slate-800 text-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              YOLOv8n vs YOLO11n
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("evidence")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === "evidence"
                  ? "bg-slate-800 text-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Plots & Evidence ({totalAssetsCount})
            </button>
          </nav>

          {/* Right Status Indicator */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOffline ? "bg-rose-500" : health?.onnx_loaded ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className={apiOffline ? "text-rose-400" : "text-emerald-300"}>
              {apiOffline
                ? "API OFFLINE"
                : health?.onnx_loaded
                ? `ONNX READY (${health.input_size.join("x")})`
                : "MODEL DEGRADED"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-6">
        {/* TAB 1: PALLET INSPECTOR */}
        {activeTab === "inspector" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Control Column */}
            <section className="flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#0d1422] p-5 lg:col-span-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Warehouse Floor Capture
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-white">
                  Upload Dock Photo & Detection Controls
                </h2>
              </div>

              {/* Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0] ?? null;
                  handleFileChange(dropped);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-amber-500/40 bg-[#0a101c] px-4 py-7 text-center transition hover:border-amber-400 hover:bg-[#10192b]"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                />
                <Upload className="h-6 w-6 text-amber-400" />
                <p className="mt-2.5 text-sm font-medium text-slate-200">
                  {selectedFile ? selectedFile.name : "Click or drag warehouse photo here"}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  Local CPU inference via {health?.model_file || "pallet_detector.onnx"}
                </p>
              </div>

              {/* Sliders */}
              <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0a101c] p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                  Runtime Thresholds
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">Confidence Threshold</span>
                    <span className="font-mono text-amber-400">{confThreshold.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.95}
                    step={0.05}
                    value={confThreshold}
                    onChange={(e) => setConfThreshold(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">NMS IoU Threshold</span>
                    <span className="font-mono text-amber-400">{iouThreshold.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.9}
                    step={0.05}
                    value={iouThreshold}
                    onChange={(e) => setIouThreshold(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">Dock Capacity Limit (Pallets)</span>
                    <span className="font-mono text-emerald-400">{dockCapacity} units</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={30}
                    step={1}
                    value={dockCapacity}
                    onChange={(e) => setDockCapacity(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isDetecting || !selectedFile || apiOffline}
                onClick={handleDetect}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ScanSearch className="h-4 w-4" />
                {isDetecting ? "Running ONNX Detection..." : "Detect & Count Pallets"}
              </button>

              {/* Session Log */}
              <div className="border-t border-slate-800 pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Session Log ({sessionLogs.length})
                  </span>
                  <button
                    type="button"
                    disabled={sessionLogs.length === 0}
                    onClick={exportSessionCsv}
                    className="flex items-center gap-1 font-mono text-[11px] text-sky-400 hover:text-sky-300 disabled:opacity-40"
                  >
                    <Download className="h-3 w-3" />
                    Export CSV
                  </button>
                </div>

                {sessionLogs.length === 0 ? (
                  <p className="rounded-lg border border-slate-800/80 bg-[#0a101c] p-3 text-center font-mono text-xs text-slate-500">
                    No warehouse scans in this session yet.
                  </p>
                ) : (
                  <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                    {sessionLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0a101c] px-3 py-2 font-mono text-xs"
                      >
                        <div className="truncate pr-2 text-slate-300">
                          {log.filename}
                          <span className="ml-1.5 text-[10px] text-slate-500">{log.timestamp}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-semibold text-amber-400">{log.pallet_count} plt</span>
                          <span className="text-[10px] text-slate-400">{log.inference_ms} ms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Right Results Column */}
            <section className="flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#0d1422] p-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Real-Time Detection Telemetry
                </p>
                {result && (
                  <span className="flex items-center gap-1.5 font-mono text-xs text-amber-400">
                    <Activity className="h-3.5 w-3.5" />
                    {result.inference_ms.toFixed(2)} ms | {result.image_width}x{result.image_height}px
                  </span>
                )}
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Pallets Detected
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-amber-400">
                    {result ? result.pallet_count : "--"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Dock Status
                  </p>
                  <div className="mt-2">
                    {result ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${getStatusBadgeClass(
                          result.dock_status
                        )}`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {result.dock_status.replace("_", " ")}
                      </span>
                    ) : (
                      <span className="font-mono text-2xl font-bold text-slate-500">--</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Avg Confidence
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-sky-400">
                    {result ? `${(result.avg_confidence * 100).toFixed(1)}%` : "--"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Dock Occupancy
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">
                    {result ? `${result.occupancy_pct.toFixed(0)}%` : "--"}
                  </p>
                </div>
              </div>

              {/* Side-by-side Image Comparison */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-3.5">
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Original Warehouse Photo
                  </p>
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[#060911]">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Original warehouse input"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-600">
                        <Box className="h-8 w-8" />
                        <span className="font-mono text-xs">Awaiting image upload</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-3.5">
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    YOLO ONNX Bounding Box Overlay
                  </p>
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[#060911]">
                    {result ? (
                      <img
                        src={result.annotated_image_data_url}
                        alt="Annotated pallet detections"
                        className="h-full w-full cursor-zoom-in object-contain"
                        onClick={() =>
                          setLightboxImg({
                            src: result.annotated_image_data_url,
                            title: `${result.filename} — ${result.pallet_count} pallets detected`,
                          })
                        }
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-600">
                        <Layers className="h-8 w-8" />
                        <span className="font-mono text-xs">Run detection to inspect boxes</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Detected Objects Table */}
              <div className="rounded-xl border border-slate-800 bg-[#0a101c] p-4">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Detected Bounding Boxes ({result?.detections.length ?? 0})
                </p>
                {!result || result.detections.length === 0 ? (
                  <p className="py-4 text-center font-mono text-xs text-slate-500">
                    {result
                      ? "No pallets exceeded the active confidence threshold. Try lowering Confidence Threshold."
                      : "Detection coordinates and confidence scores will appear here."}
                  </p>
                ) : (
                  <div className="max-h-60 overflow-auto">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="pb-2 pr-3">ID</th>
                          <th className="pb-2 pr-3">Class</th>
                          <th className="pb-2 pr-3">Confidence</th>
                          <th className="pb-2 pr-3">BBox [x1, y1, x2, y2]</th>
                          <th className="pb-2 text-right">Frame Area</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {result.detections.map((d) => (
                          <tr key={d.id} className="hover:bg-slate-800/30">
                            <td className="py-2 pr-3 text-amber-400">#{d.id}</td>
                            <td className="py-2 pr-3 uppercase text-slate-200">{d.class_name}</td>
                            <td className="py-2 pr-3">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                                  <div
                                    className="h-full bg-emerald-400"
                                    style={{ width: `${Math.min(100, d.confidence * 100)}%` }}
                                  />
                                </div>
                                <span className="text-emerald-300">{(d.confidence * 100).toFixed(1)}%</span>
                              </div>
                            </td>
                            <td className="py-2 pr-3 text-slate-400">[{d.bbox_xyxy.join(", ")}]</td>
                            <td className="py-2 text-right text-slate-300">{d.area_pct.toFixed(2)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: YOLOV8N VS YOLO11N BENCHMARK & CSV INSPECTOR */}
        {activeTab === "benchmark" && (
          <div className="space-y-6">
            {/* Model Info Banner */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-[#0d1422] p-4">
                <p className="font-mono text-[11px] uppercase text-slate-400">Active ONNX Runtime</p>
                <p className="mt-1 font-mono text-sm font-semibold text-amber-400">
                  {modelInfo?.model_file || "pallet_detector.onnx"}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  Input: {JSON.stringify(modelInfo?.input_shape || [])}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1422] p-4">
                <p className="font-mono text-[11px] uppercase text-slate-400">Checkpoints Archived</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-200">
                  {modelInfo?.available_checkpoints.join(", ") || "None"}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  Classes: {modelInfo?.class_names.join(", ") || "pallet"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1422] p-4">
                <p className="font-mono text-[11px] uppercase text-slate-400">Reports Audited</p>
                <p className="mt-1 font-mono text-sm font-semibold text-emerald-400">
                  {Object.keys(analytics?.csv_reports || {}).length} CSV &{" "}
                  {Object.keys(analytics?.json_reports || {}).length} JSON files
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500">Loaded live from reports/</p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#0d1422] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Validation Benchmark (reports/validation_comparison.csv)
                </h3>
                {validationBarData.length > 0 && validationMetricKeys.length > 0 ? (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={validationBarData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="model" stroke="#94a3b8" fontSize={12} />
                        <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0f172a",
                            borderColor: "#334155",
                            fontSize: "12px",
                          }}
                        />
                        <Legend />
                        {validationMetricKeys.map((mk, idx) => (
                          <Bar
                            key={mk}
                            dataKey={mk}
                            fill={["#f59e0b", "#10b981", "#38bdf8", "#a78bfa"][idx % 4]}
                            radius={[4, 4, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="py-16 text-center font-mono text-xs text-slate-500">
                    validation_comparison.csv metrics not available for chart rendering.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0d1422] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Training mAP50 Curve: YOLOv8n vs YOLO11n
                </h3>
                {trainingCurveData.length > 0 ? (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trainingCurveData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={12} />
                        <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0f172a",
                            borderColor: "#334155",
                            fontSize: "12px",
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="yolov8n"
                          name="YOLOv8n mAP50"
                          stroke="#38bdf8"
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="yolo11n"
                          name="YOLO11n mAP50"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="py-16 text-center font-mono text-xs text-slate-500">
                    yolov8n_results.csv / yolo11n_results.csv not found.
                  </p>
                )}
              </div>
            </div>

            {/* Verified CSV Report Inspector */}
            <div className="rounded-2xl border border-slate-800 bg-[#0d1422] p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">
                Verified CSV Report Inspector (reports/*.csv)
              </h3>
              <div className="mb-4 flex flex-wrap gap-2">
                {Object.keys(analytics?.csv_reports || {}).map((csvName) => (
                  <button
                    key={csvName}
                    type="button"
                    onClick={() => setSelectedCsv(csvName)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                      selectedCsv === csvName
                        ? "border-amber-500/60 bg-amber-500/15 text-amber-300"
                        : "border-slate-800 bg-[#0a101c] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {csvName}
                  </button>
                ))}
              </div>

              {activeCsvRows.length > 0 ? (
                <div className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-[#0a101c]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="sticky top-0 border-b border-slate-800 bg-[#11192b] text-[11px] uppercase text-slate-400">
                      <tr>
                        {activeCsvColumns.map((col) => (
                          <th key={col} className="whitespace-nowrap px-3.5 py-2.5">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {activeCsvRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-800/30">
                          {activeCsvColumns.map((col) => (
                            <td key={col} className="whitespace-nowrap px-3.5 py-2 text-slate-300">
                              {row[col] === null || row[col] === undefined ? "-" : String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-8 text-center font-mono text-xs text-slate-500">
                  No CSV report data loaded.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PLOTS & EVIDENCE */}
        {activeTab === "evidence" && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-300">
                Evaluation Plots (assets/plots/ — {analytics?.plots.length ?? 0})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(analytics?.plots || []).map((plotName) => {
                  const url = `${API_BASE}/static/plots/${encodeURIComponent(plotName)}`;
                  return (
                    <div
                      key={plotName}
                      className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1422]"
                    >
                      <div className="border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
                        {plotName}
                      </div>
                      <div className="bg-white p-2">
                        <img
                          src={url}
                          alt={plotName}
                          loading="lazy"
                          className="h-72 w-full cursor-zoom-in object-contain"
                          onClick={() => setLightboxImg({ src: url, title: plotName })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-300">
                Prediction Examples & Error Analysis (assets/examples/ — {analytics?.examples.length ?? 0})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(analytics?.examples || []).map((exName) => {
                  const url = `${API_BASE}/static/examples/${encodeURIComponent(exName)}`;
                  return (
                    <div
                      key={exName}
                      className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1422]"
                    >
                      <div className="border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
                        {exName}
                      </div>
                      <div className="bg-[#080c14] p-2">
                        <img
                          src={url}
                          alt={exName}
                          loading="lazy"
                          className="h-72 w-full cursor-zoom-in object-contain"
                          onClick={() => setLightboxImg({ src: url, title: exName })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d1422]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <span className="font-mono text-xs text-slate-300">{lightboxImg.title}</span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[82vh] overflow-auto bg-[#080c14] p-3">
              <img
                src={lightboxImg.src}
                alt={lightboxImg.title}
                className="mx-auto max-h-[78vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
