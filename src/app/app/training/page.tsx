"use client";

import { useRouter } from "next/navigation";
import { History, LineChart, Play, Plus } from "lucide-react";
import { trainerById } from "@/lib/store/selectors";
import { useDemoState } from "@/lib/store/demo-store";
import { startWorkout } from "@/lib/store/training-actions";
import { activePlan, lastDoneRoutine, nextPlanRoutine, ownRoutines, planRoutines } from "@/lib/store/training-selectors";
import type { Routine } from "@/types";
import { Group, PageHeader, Row, SectionLabel, fmtDay } from "./ui";

/**
 * Training home, kept deliberately simple for everyday members:
 * start a workout, pick one of "My workouts", create one, or look back.
 * Plan details, the exercise library and records live one tap deeper.
 */
export default function TrainingHome() {
  const state = useDemoState();
  const router = useRouter();

  if (!state) return <div className="p-5 pt-14"><div className="h-8 w-40 animate-pulse rounded-md bg-hairline" /></div>;

  const plan = activePlan(state);
  const coach = plan && trainerById(plan.trainerId);
  const workouts: Routine[] = [...planRoutines(state, plan?.id), ...ownRoutines(state)];
  const next = nextPlanRoutine(state) ?? workouts[0];
  const active = state.activeWorkout;

  function start(routineId?: string) {
    if (!active) startWorkout(routineId);
    router.push("/app/training/workout");
  }

  return (
    <div className="pb-10">
      <PageHeader title="Training" />

      {/* 1. Start workout */}
      <div className="mt-5 px-5">
        <button
          onClick={() => start(next?.id)}
          className="flex w-full items-center gap-4 rounded-xl bg-blue-600 px-4 py-4 text-left text-white shadow-[0_10px_24px_-12px_rgb(37_99_235/0.6)] transition-colors hover:bg-blue-700"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/20 text-white">
            <Play className="size-5 translate-x-px fill-current" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.05rem] font-semibold">{active ? "Resume workout" : "Start workout"}</span>
            <span className="block truncate text-sm text-white/75">{active ? active.log.name : next ? next.name : "Empty workout"}</span>
          </span>
        </button>
        {!active && (
          <button onClick={() => start()} className="mt-2.5 w-full text-center text-sm font-medium text-blue-600">
            Start an empty workout
          </button>
        )}
      </div>

      {/* 2. My workouts: coach-assigned and own routines in one list */}
      <SectionLabel>My workouts</SectionLabel>
      <Group>
        {workouts.map((r) => {
          const last = lastDoneRoutine(state, r.id);
          const by = r.source === "trainer" ? `By ${coach?.name ?? "your coach"}` : "Your workout";
          return (
            <Row
              key={r.id}
              href={`/app/training/routines/${r.id}`}
              title={r.name}
              subtitle={`${by} · ${last ? `last ${fmtDay(last.startedAt)}` : "not done yet"}`}
              chevron={false}
              trailing={
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); start(r.id); }}
                  aria-label={`Start ${r.name}`}
                  disabled={Boolean(active)}
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-blue-600/40 text-blue-600 transition-colors hover:border-blue-600 hover:bg-blue-50 disabled:border-hairline disabled:text-slate/40"
                >
                  <Play className="size-3.5 translate-x-px" strokeWidth={2.2} />
                </button>
              }
            />
          );
        })}
        {/* 3. Create a workout (the exercise library opens from here) */}
        <Row href="/app/training/routines/new" leading={<Plus className="size-5 text-blue-600" />} title={<span className="text-blue-600">Create a workout</span>} />
      </Group>

      {/* 4 + 5. Look back */}
      <Group className="mt-8">
        <Row href="/app/training/history" leading={<History className="size-5 text-slate" strokeWidth={1.7} />} title="Workout history" />
        <Row href="/app/training/records" leading={<LineChart className="size-5 text-slate" strokeWidth={1.7} />} title="My progress" />
      </Group>

      <p className="mt-8 px-5 text-center text-[0.7rem] text-slate/80">Sample training data for the demo</p>
    </div>
  );
}
