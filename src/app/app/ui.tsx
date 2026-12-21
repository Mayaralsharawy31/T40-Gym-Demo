"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Member app building blocks shared by every screen. The basic list pieces
 * live with Training (where they were first built) and are re-exported here.
 */
export { Chip, Group, PageHeader, Row, SectionLabel, Sheet, Stat, fmtDay, inputLight } from "./training/ui";

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-40";
export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-hairline bg-white px-5 text-sm font-semibold text-graphite transition-colors hover:border-slate/40 disabled:opacity-40";
export const btnSmall =
  "inline-flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-colors disabled:opacity-40";

/** Loading placeholder while the saved demo state is read (avoids hydration mismatches). */
export function Loading() {
  return (
    <div className="space-y-4 p-5 pt-14 md:pt-9">
      <div className="h-8 w-40 animate-pulse rounded-md bg-hairline" />
      <div className="h-24 animate-pulse rounded-xl bg-hairline" />
      <div className="h-40 animate-pulse rounded-xl bg-hairline" />
    </div>
  );
}

/** Two or three segments, like an iOS segmented control. */
export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div role="tablist" className="mx-5 grid rounded-lg bg-black/[0.05] p-0.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("min-h-9 rounded-md text-sm font-medium transition-colors", value === o.value ? "bg-white text-graphite shadow-sm" : "text-slate")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Horizontally scrolling day picker. It scrolls on its own (touch-pan-x,
 * contained overscroll) so the page never scrolls sideways on iPhone.
 */
export function DayStrip({ days, value, onChange, marks }: { days: Date[]; value: number; onChange: (i: number) => void; marks?: boolean[] }) {
  return (
    <div className="no-scrollbar flex min-w-0 touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-5 pb-1">
      {days.map((d, i) => (
        <button
          key={d.toDateString()}
          onClick={() => onChange(i)}
          aria-pressed={value === i}
          className={cn(
            "flex w-[3.25rem] shrink-0 flex-col items-center rounded-xl py-2 transition-colors",
            value === i ? "bg-blue-600 text-white" : "bg-white text-graphite ring-1 ring-inset ring-hairline",
          )}
        >
          <span className={cn("text-[0.68rem] font-medium uppercase", value === i ? "text-white/80" : "text-slate")}>
            {d.toDateString() === new Date().toDateString() ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" })}
          </span>
          <span className="text-lg font-semibold tabular-nums">{d.getDate()}</span>
          <span className={cn("size-1 rounded-full", marks?.[i] ? (value === i ? "bg-white" : "bg-blue-600") : "bg-transparent")} />
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative block h-[31px] w-[51px] shrink-0 rounded-full p-0 transition-colors", checked ? "bg-blue-600" : "bg-black/15")}
    >
      <span className={cn("absolute left-[2px] top-[2px] size-[27px] rounded-full bg-white shadow transition-transform", checked ? "translate-x-[20px]" : "translate-x-0")} />
    </button>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="mx-5 rounded-xl border border-dashed border-hairline px-4 py-6 text-center text-sm text-slate">{children}</p>;
}

/** Small status pill. */
export function Pill({ tone = "slate", children }: { tone?: "slate" | "blue" | "green" | "amber" | "red"; children: React.ReactNode }) {
  const tones = {
    slate: "bg-black/[0.05] text-slate",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
  };
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[0.7rem] font-semibold capitalize", tones[tone])}>{children}</span>;
}

/** The next n days starting today, at midnight. */
export function nextDays(n: number, from = new Date()) {
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: n }, (_, i) => new Date(start.getTime() + i * 86_400_000));
}

/** Round coach photo (illustrative stock photo) or initials. */
export function Avatar({ src, name, size = 40 }: { src?: string; name: string; size?: number }) {
  const letters = name.replace(/^Coach\s+/, "").split(" ").map((w) => w[0]).join("").slice(0, 2);
  return (
    <span className="relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-graphite text-xs font-semibold text-white" style={{ width: size, height: size }}>
      {src ? <Image src={src} alt={name} fill sizes={`${size}px`} className="object-cover" /> : letters}
    </span>
  );
}
