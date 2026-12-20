"use client";

import { MessageSquare } from "lucide-react";
import { useDemoState } from "@/lib/store/demo-store";
import { finishedLogs } from "@/lib/store/training-selectors";
import { durationMin, formatVolume, volume } from "@/lib/training";
import { Group, PageHeader, Row, fmtDay } from "../ui";

/** Workout history grouped by month. */
export default function History() {
  const state = useDemoState();
  if (!state) return null;
  const logs = finishedLogs(state);
  const months = new Map<string, typeof logs>();
  for (const l of logs) {
    const k = new Date(l.startedAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    months.set(k, [...(months.get(k) ?? []), l]);
  }

  return (
    <div className="pb-10">
      <PageHeader title="History" back="/app/training" subtitle={`${logs.length} workouts`} />
      {[...months].map(([month, ls]) => (
        <section key={month}>
          <h2 className="mb-2 mt-7 px-5 text-xs font-semibold uppercase tracking-wider text-slate">{month} · {ls.length}</h2>
          <Group>
            {ls.map((l) => (
              <Row
                key={l.id}
                href={`/app/training/history/${l.id}`}
                title={l.name}
                subtitle={`${fmtDay(l.startedAt)} · ${durationMin(l)} min · ${formatVolume(volume(l))}`}
                trailing={
                  <span className="flex items-center gap-2">
                    {l.review?.comment && <MessageSquare className="size-4 text-blue-600" aria-label="Coach feedback" />}
                    {l.prs?.length ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">{l.prs.length} PR</span> : null}
                  </span>
                }
              />
            ))}
          </Group>
        </section>
      ))}
    </div>
  );
}
