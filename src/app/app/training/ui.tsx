"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { exercises, muscleGroups } from "@/data/exercises";
import { cn } from "@/lib/utils";
import type { MuscleGroup } from "@/types";

/**
 * Small native-style building blocks for the member app Training section
 * (light theme): page header, grouped lists, rows, inputs and a bottom sheet.
 */

export const inputLight =
  "w-full rounded-lg border border-hairline bg-white px-3 py-2.5 text-[0.95rem] text-graphite placeholder:text-slate/60 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";

export function PageHeader({ title, back, right, subtitle }: { title: string; back?: string; right?: React.ReactNode; subtitle?: string }) {
  return (
    <header className="px-5 pt-14 md:pt-9">
      <div className="flex h-9 items-center justify-between">
        {back ? (
          <Link href={back} className="-ml-2 flex items-center gap-0.5 rounded-full py-1 pr-2 text-sm font-medium text-blue-600">
            <ChevronLeft className="size-5" /> Back
          </Link>
        ) : (
          <span />
        )}
        {right}
      </div>
      <h1 className="mt-1 text-[1.75rem] font-semibold leading-tight tracking-tight text-graphite">{title}</h1>
      {subtitle && <p className="mt-0.5 text-sm text-slate">{subtitle}</p>}
    </header>
  );
}

export function SectionLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-2 mt-8 flex items-baseline justify-between px-5">
      <h2 className="text-[1.05rem] font-semibold tracking-tight text-graphite">{children}</h2>
      {action}
    </div>
  );
}

/** iOS-style grouped list: one white surface, hairline separators. */
export function Group({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white", className)}>{children}</div>;
}

export function Row({
  href,
  onClick,
  title,
  subtitle,
  leading,
  trailing,
  chevron = true,
}: {
  href?: string;
  onClick?: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
}) {
  const body = (
    <>
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-graphite">{title}</p>
        {subtitle && <p className="mt-0.5 truncate text-sm text-slate">{subtitle}</p>}
      </div>
      {trailing}
      {chevron && <ChevronRight className="size-4 shrink-0 text-slate/50" />}
    </>
  );
  const cls = "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-paper/70";
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{body}</button>;
  return <div className={cls}>{body}</div>;
}

export function Chip({ active, children, onClick }: { active?: boolean; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active ? "border-blue-200 bg-blue-50 text-blue-700" : "border-hairline bg-white text-graphite hover:border-slate/40",
      )}
    >
      {children}
    </button>
  );
}

/** Bottom sheet inside the phone frame. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-black/35" onClick={onClose} />
      <div className="relative flex max-h-[85%] w-full max-w-[430px] flex-col rounded-t-2xl bg-paper shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <h2 className="font-semibold text-graphite">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-slate hover:bg-black/5">
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto pb-6">{children}</div>
      </div>
    </div>
  );
}

/** Search + muscle filter + list. Used by the library, the routine builder and the logger. */
export function ExerciseList({ onPick, hrefFor }: { onPick?: (id: string) => void; hrefFor?: (id: string) => string }) {
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState<MuscleGroup | "All">("All");
  const list = useMemo(
    () =>
      exercises.filter(
        (e) => (muscle === "All" || e.muscle === muscle || e.secondary?.includes(muscle)) && e.name.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [q, muscle],
  );
  return (
    <div>
      <div className="px-5 pt-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises" className={cn(inputLight, "pl-9")} aria-label="Search exercises" />
        </label>
      </div>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        {(["All", ...muscleGroups] as const).map((m) => (
          <Chip key={m} active={muscle === m} onClick={() => setMuscle(m)}>{m}</Chip>
        ))}
      </div>
      <Group className="mt-3">
        {list.map((e) => (
          <Row
            key={e.id}
            href={hrefFor?.(e.id)}
            onClick={onPick ? () => onPick(e.id) : undefined}
            title={e.name}
            subtitle={`${e.muscle} · ${e.equipment}`}
            chevron={!onPick}
            trailing={onPick ? <span className="text-sm font-medium text-blue-600">Add</span> : undefined}
          />
        ))}
        {list.length === 0 && <p className="px-4 py-6 text-center text-sm text-slate">No exercises match.</p>}
      </Group>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-slate">{label}</p>
      <p className="mt-0.5 truncate text-lg font-semibold tabular-nums text-graphite">{value}</p>
    </div>
  );
}

export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
