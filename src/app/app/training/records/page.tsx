"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { LineChart } from "@/components/charts/LineChart";
import { exerciseById } from "@/data/exercises";
import { useDemoState } from "@/lib/store/demo-store";
import { exerciseHistory, personalRecords } from "@/lib/store/training-selectors";
import { formatSet, metricLabel, metricUnit } from "@/lib/training";
import { Chip, Group, PageHeader, Row, SectionLabel, fmtDay } from "../ui";

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Personal records and an exercise progression chart. */
export default function Records() {
  const state = useDemoState();
  const [pick, setPick] = useState<string | null>(null);
  if (!state) return null;

  const prs = personalRecords(state);
  const tracked = prs.filter((p) => p.sessions > 1);
  const selected = pick ?? tracked.find((p) => exerciseById(p.exerciseId)?.kind === "weight")?.exerciseId ?? tracked[0]?.exerciseId;
  const ex = selected ? exerciseById(selected) : undefined;
  const hist = selected ? exerciseHistory(state, state.currentMemberId, selected) : [];

  return (
    <div className="pb-10">
      <PageHeader title="Records & progress" back="/app/training" />

      <SectionLabel>Progression</SectionLabel>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1">
        {tracked.map((p) => (
          <Chip key={p.exerciseId} active={p.exerciseId === selected} onClick={() => setPick(p.exerciseId)}>{exerciseById(p.exerciseId)?.name}</Chip>
        ))}
      </div>
      {ex && (
        <div className="mt-4 px-3">
          <p className="px-2 text-sm text-slate">{metricLabel(ex)} · {metricUnit(ex)}</p>
          <LineChart className="mt-2" points={hist.map((h) => ({ date: h.date, value: r1(h.best), detail: h.heaviest ? formatSet(ex, h.heaviest) : undefined }))} unit={metricUnit(ex)} />
        </div>
      )}

      <SectionLabel action={<span className="text-xs text-slate">{prs.length} exercises</span>}>Personal records</SectionLabel>
      <Group>
        {prs.map((p) => {
          const e = exerciseById(p.exerciseId);
          const value = e?.kind === "weight" && p.heaviest ? formatSet(e, p.heaviest) : `${r1(p.best)} ${metricUnit(e)}`;
          const recent = Date.now() - new Date(p.date).getTime() < 14 * 86_400_000;
          return (
            <Row
              key={p.exerciseId}
              href={`/app/training/exercises/${p.exerciseId}`}
              leading={<Trophy className={recent ? "size-5 text-amber-500" : "size-5 text-slate/40"} strokeWidth={1.8} />}
              title={e?.name}
              subtitle={`${value} · ${fmtDay(p.date)}${p.gain > 0 ? ` · +${r1(p.gain)} ${metricUnit(e)}` : ""}`}
            />
          );
        })}
      </Group>
      <p className="mt-3 px-5 text-xs text-slate">Records use estimated one-rep max for weighted lifts, reps for bodyweight moves and time for holds.</p>
    </div>
  );
}
