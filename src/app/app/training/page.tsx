"use client";

import { useRouter } from "next/navigation";
import { BookOpen, History, Play, Plus, Trophy } from "lucide-react";
import { trainerById } from "@/lib/store/selectors";
import { useDemoState } from "@/lib/store/demo-store";
import { startWorkout } from "@/lib/store/training-actions";
import {
  activePlan, finishedLogs, lastDoneRoutine, ownRoutines, periodStats, planRoutines, planWeek,
} from "@/lib/store/training-selectors";
import Link from "next/link";
import { durationMin, formatVolume, volume as volumeOf } from "@/lib/training";
import { exercises } from "@/data/exercises";
import type { Routine } from "@/types";
import { Group, PageHeader, Row, SectionLabel, fmtDay } from "./ui";

/** Training hub: plan from the coach, own routines, shortcuts and recent sessions. */
export default function TrainingHome() {
  const state = useDemoState();
  const router = useRouter();

  if (!state) return <div className="p-5 pt-14"><div className="h-8 w-40 animate-pulse rounded-md bg-hairline" /></div>;

  const plan = activePlan(state);
  const coach = plan && trainerById(plan.trainerId);
  const fromCoach = planRoutines(state, plan?.id);
  const mine = ownRoutines(state);
  const logs = finishedLogs(state);
  const month = periodStats(logs, 30);
  const active = state.activeWorkout;

  function start(routineId?: string) {
    if (!active) startWorkout(routineId);
    router.push("/app/training/workout");
  }

  const routineRow = (r: Routine) => {
    const last = lastDoneRoutine(state, r.id);
    return (
      <Row
        key={r.id}
        href={`/app/training/routines/${r.id}`}
        title={r.name}
        subtitle={`${r.exercises.length} exercises · ${last ? `last done ${fmtDay(last.startedAt)}` : "not done yet"}`}
        chevron={false}
        trailing={
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); start(r.id); }}
            aria-label={`Start ${r.name}`}
            disabled={Boolean(active)}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:bg-slate/30"
          >
            <Play className="size-4 translate-x-px fill-current" />
          </button>
        }
      />
    );
  };

  return (
    <div className="pb-10">
      <PageHeader
        title="Training"
        right={
          <Link href="/app/training/routines/new" className="flex items-center gap-1 text-sm font-medium text-blue-600">
            <Plus className="size-4" /> New routine
          </Link>
        }
      />

      {/* Last 30 days, one quiet line */}
      <p className="mt-1 px-5 text-sm text-slate">
        Last 30 days · <span className="font-medium text-graphite">{month.workouts} workouts</span> · {formatVolume(month.volume)} lifted · {month.prs} records
      </p>

      {active && (
        <button
          onClick={() => router.push("/app/training/workout")}
          className="mx-5 mt-5 flex w-[calc(100%-2.5rem)] items-center justify-between rounded-xl bg-graphite px-4 py-3.5 text-left text-white"
        >
          <span>
            <span className="block text-xs text-white/60">In progress</span>
            <span className="font-medium">{active.log.name}</span>
          </span>
          <span className="rounded-full bg-blue-600 px-3.5 py-1.5 text-sm font-semibold">Resume</span>
        </button>
      )}

      {plan && (
        <>
          <SectionLabel action={<span className="text-xs text-slate">Week {planWeek(plan.startsAt, plan.weeks)} of {plan.weeks}</span>}>
            From {coach?.name ?? "your coach"}
          </SectionLabel>
          <div className="px-5 pb-3">
            <p className="font-medium text-graphite">{plan.title}</p>
            {plan.note && <p className="mt-1 border-l-2 border-blue-600 pl-3 text-sm leading-snug text-slate">“{plan.note}”</p>}
          </div>
          <Group>{fromCoach.map(routineRow)}</Group>
        </>
      )}

      <SectionLabel>My routines</SectionLabel>
      <Group>
        {mine.map(routineRow)}
        <Row onClick={() => start()} title="Empty workout" subtitle="Add exercises as you go" chevron={false} leading={<Plus className="size-5 text-blue-600" />} />
      </Group>

      <SectionLabel>Explore</SectionLabel>
      <Group>
        <Row href="/app/training/exercises" leading={<BookOpen className="size-5 text-slate" strokeWidth={1.7} />} title="Exercise library" subtitle={`${exercises.length} exercises with technique cues`} />
        <Row href="/app/training/records" leading={<Trophy className="size-5 text-slate" strokeWidth={1.7} />} title="Records & progress" subtitle="Personal bests and progression charts" />
        <Row href="/app/training/history" leading={<History className="size-5 text-slate" strokeWidth={1.7} />} title="Workout history" subtitle={`${logs.length} sessions logged`} />
      </Group>

      <SectionLabel action={<Link href="/app/training/history" className="text-sm font-medium text-blue-600">See all</Link>}>
        Recent
      </SectionLabel>
      <Group>
        {logs.slice(0, 3).map((l) => (
          <Row
            key={l.id}
            href={`/app/training/history/${l.id}`}
            title={l.name}
            subtitle={`${fmtDay(l.startedAt)} · ${durationMin(l)} min · ${formatVolume(volumeOf(l))}`}
            trailing={l.prs?.length ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">{l.prs.length} PR</span> : undefined}
          />
        ))}
      </Group>

      <p className="mt-8 px-5 text-center text-[0.7rem] text-slate/80">Sample training data for the demo</p>
    </div>
  );
}
