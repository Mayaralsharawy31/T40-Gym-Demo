"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface LinePoint {
  date: string; // ISO
  value: number;
  /** optional second line in the tooltip, e.g. "50 kg × 8" */
  detail?: string;
}

/**
 * Single-series progression chart. Thin 2px line, recessive grid, the latest
 * value labelled directly, and a crosshair + tooltip on hover / touch.
 * Works on the light member app and the dark dashboard.
 */
export function LineChart({
  points,
  unit,
  theme = "light",
  height = 180,
  className,
}: {
  points: LinePoint[];
  unit: string;
  theme?: "light" | "dark";
  height?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(200, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const c =
    theme === "light"
      ? { line: "#1f52e0", grid: "#e4e4df", text: "#6a6e76", ring: "#ffffff", tipBg: "bg-graphite text-white" }
      : { line: "#6f9dff", grid: "rgb(255 255 255 / 0.08)", text: "#9a9ea7", ring: "#111215", tipBg: "bg-bone text-ink-900" };

  if (points.length === 0) {
    return <div className={cn("grid place-items-center text-sm", theme === "light" ? "text-slate" : "text-steel-400", className)} style={{ height }}>No sessions logged yet</div>;
  }

  const pad = { l: 36, r: 16, t: 14, b: 24 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const vals = points.map((p) => p.value);
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi - lo < 1) { hi += 1; lo -= 1; }
  const span = hi - lo;
  lo = Math.max(0, lo - span * 0.15);
  hi = hi + span * 0.15;
  // round the scale to whole steps so the axis reads cleanly
  const stepGuess = (hi - lo) / 2;
  const step = stepGuess > 20 ? 10 : stepGuess > 5 ? 5 : stepGuess > 2 ? 2 : stepGuess > 1 ? 1 : 0.5;
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const t0 = new Date(points[0].date).getTime();
  const t1 = new Date(points[points.length - 1].date).getTime();
  const x = (d: string) => pad.l + (t1 === t0 ? w / 2 : ((new Date(d).getTime() - t0) / (t1 - t0)) * w);
  const y = (v: number) => pad.t + h - ((v - lo) / (hi - lo)) * h;
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const ticks = [lo, (lo + hi) / 2, hi];
  const fmt = (v: number) => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toString();
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const last = points[points.length - 1];
  const active = hover != null ? points[hover] : null;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(x(p.date) - px) < Math.abs(x(points[best].date) - px)) best = i; });
    setHover(best);
  }

  return (
    <div ref={ref} className={cn("relative select-none", className)}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Progression from ${fmt(points[0].value)} to ${fmt(last.value)} ${unit} over ${points.length} sessions`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
        className="touch-pan-y"
      >
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke={c.grid} strokeWidth={1} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={c.text}>{fmt(t)}</text>
          </g>
        ))}
        <text x={pad.l} y={height - 6} fontSize={11} fill={c.text}>{fmtDate(points[0].date)}</text>
        <text x={width - pad.r} y={height - 6} fontSize={11} fill={c.text} textAnchor="end">{fmtDate(last.date)}</text>
        <path d={path} fill="none" stroke={c.line} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.length <= 24 && points.map((p, i) => (
          <circle key={i} cx={x(p.date)} cy={y(p.value)} r={3} fill={c.line} stroke={c.ring} strokeWidth={2} />
        ))}
        {/* latest value, labelled directly */}
        {hover == null && (
          <>
            <circle cx={x(last.date)} cy={y(last.value)} r={5} fill={c.line} stroke={c.ring} strokeWidth={2} />
            <text x={x(last.date) - 8} y={y(last.value) - 10} textAnchor="end" fontSize={12} fontWeight={600} fill={c.line}>
              {fmt(last.value)} {unit}
            </text>
          </>
        )}
        {active && (
          <>
            <line x1={x(active.date)} x2={x(active.date)} y1={pad.t} y2={pad.t + h} stroke={c.text} strokeOpacity={0.4} strokeWidth={1} />
            <circle cx={x(active.date)} cy={y(active.value)} r={5} fill={c.line} stroke={c.ring} strokeWidth={2} />
          </>
        )}
      </svg>
      {active && (
        <div
          className={cn("pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs shadow-lg", c.tipBg)}
          style={{ left: Math.min(Math.max(x(active.date), 60), width - 60) }}
        >
          <p className="font-semibold">{fmt(active.value)} {unit}</p>
          <p className="opacity-70">{fmtDate(active.date)}{active.detail ? ` · ${active.detail}` : ""}</p>
        </div>
      )}
    </div>
  );
}
