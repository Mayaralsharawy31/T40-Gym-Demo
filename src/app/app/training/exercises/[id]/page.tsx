"use client";

import { useParams } from "next/navigation";
import { LineChart } from "@/components/charts/LineChart";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { exerciseById, musclePhoto } from "@/data/exercises";
import { useDemoState } from "@/lib/store/demo-store";
import { exerciseHistory } from "@/lib/store/training-selectors";
import { formatSet, metricLabel, metricUnit, summarizeSets } from "@/lib/training";
import { Group, PageHeader, Row, SectionLabel, Stat, fmtDay } from "../../ui";

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Exercise detail: technique cues, personal bests, progression chart and history. */
export default function ExerciseDetail() {
  const { id } = useParams<{ id: string }>();
  const state = useDemoState();
  const ex = exerciseById(id);
  if (!ex) return <PageHeader title="Exercise not found" back="/app/training/exercises" />;

  const hist = state ? exerciseHistory(state, state.currentMemberId, ex.id) : [];
  const best = hist.reduce((m, h) => Math.max(m, h.best), 0);
  const heaviest = hist.map((h) => h.heaviest).filter(Boolean).sort((a, b) => (b!.weight ?? 0) - (a!.weight ?? 0))[0];
  const unit = metricUnit(ex);

  return (
    <div className="pb-10">
      <PageHeader title={ex.name} back="/app/training/exercises" subtitle={`${ex.muscle}${ex.secondary?.length ? ` · ${ex.secondary.join(", ")}` : ""} · ${ex.equipment}`} />

      <div className="px-5 pt-4">
        <DemoPhoto src={musclePhoto[ex.muscle]} alt={ex.name} sizes="400px" className="aspect-[16/9] rounded-xl border-0" overlay={false} labelPosition="bottom-right" />
      </div>

      {hist.length > 0 && (
        <>
          <div className="mt-5 grid grid-cols-3 gap-3 px-5">
            <Stat label={metricLabel(ex)} value={`${r1(best)} ${unit}`} />
            <Stat label={ex.kind === "weight" ? "Heaviest set" : "Sessions"} value={ex.kind === "weight" && heaviest ? formatSet(ex, heaviest) : hist.length} />
            <Stat label="Since first" value={`${hist[hist.length - 1].best - hist[0].best >= 0 ? "+" : ""}${r1(hist[hist.length - 1].best - hist[0].best)} ${unit}`} />
          </div>
          <SectionLabel>Progression</SectionLabel>
          <div className="px-3">
            <LineChart points={hist.map((h) => ({ date: h.date, value: r1(h.best), detail: h.heaviest ? formatSet(ex, h.heaviest) : undefined }))} unit={unit} />
          </div>
          <p className="px-5 text-xs text-slate">{ex.kind === "weight" ? "Estimated one-rep max per session (Epley formula)." : `Best set per session (${unit}).`}</p>
        </>
      )}

      <SectionLabel>How to</SectionLabel>
      <ol className="space-y-2 px-5">
        {ex.cues.map((c, i) => (
          <li key={c} className="flex gap-3 text-[0.95rem] text-graphite">
            <span className="w-4 shrink-0 font-semibold tabular-nums text-blue-600">{i + 1}</span>
            {c}
          </li>
        ))}
      </ol>

      {hist.length > 0 && (
        <>
          <SectionLabel>History</SectionLabel>
          <Group>
            {[...hist].reverse().slice(0, 8).map((h) => (
              <Row key={h.logId} href={`/app/training/history/${h.logId}`} title={fmtDay(h.date)} subtitle={summarizeSets(ex, h.sets)} />
            ))}
          </Group>
        </>
      )}
    </div>
  );
}
