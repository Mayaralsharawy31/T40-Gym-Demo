"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Copy, Play, Trash2 } from "lucide-react";
import { exerciseById } from "@/data/exercises";
import { toast } from "@/components/shared/Toaster";
import { useDemoState } from "@/lib/store/demo-store";
import { trainerById } from "@/lib/store/selectors";
import { deleteRoutine, duplicateRoutine, startWorkout } from "@/lib/store/training-actions";
import { lastDoneRoutine } from "@/lib/store/training-selectors";
import { Group, PageHeader, Row, fmtDay } from "../../ui";

const restLabel = (s: number) => (s === 0 ? "no rest" : s < 60 ? `${s}s rest` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} rest`);

/** Routine detail: exercises, targets and a start button. */
export default function RoutineDetail() {
  const { id } = useParams<{ id: string }>();
  const state = useDemoState();
  const router = useRouter();
  if (!state) return null;

  const r = state.routines.find((x) => x.id === id);
  if (!r) return <PageHeader title="Routine not found" back="/app/training" />;

  const own = r.source === "member";
  const coach = r.trainerId ? trainerById(r.trainerId) : undefined;
  const plan = r.planId ? state.trainingPlans.find((p) => p.id === r.planId) : undefined;
  const last = lastDoneRoutine(state, r.id);
  const busy = Boolean(state.activeWorkout);

  return (
    <div className="pb-36">
      <PageHeader
        title={r.name}
        back="/app/training"
        subtitle={own ? r.focus || "Your routine" : `From ${coach?.name} · ${plan?.title ?? "training plan"}`}
        right={
          own ? (
            <Link href={`/app/training/routines/${r.id}/edit`} className="text-sm font-medium text-blue-600">Edit</Link>
          ) : (
            <button
              onClick={() => { const copy = duplicateRoutine(r.id); toast("Copied to My workouts. You can edit the copy."); router.push(`/app/training/routines/${copy}/edit`); }}
              className="flex items-center gap-1 text-sm font-medium text-blue-600"
            >
              <Copy className="size-4" /> Save a copy
            </button>
          )
        }
      />
      {!own && plan?.note && <p className="mx-5 mt-3 border-l-2 border-blue-600 pl-3 text-sm leading-snug text-slate">“{plan.note}”</p>}
      <p className="mt-2 px-5 text-sm text-slate">{r.exercises.length} exercises · {r.exercises.reduce((n, e) => n + e.sets, 0)} sets{last ? ` · last done ${fmtDay(last.startedAt)}` : ""}</p>

      <Group className="mt-5">
        {r.exercises.map((re, i) => {
          const ex = exerciseById(re.exerciseId);
          return (
            <Row
              key={`${re.exerciseId}-${i}`}
              href={`/app/training/exercises/${re.exerciseId}`}
              leading={<span className="w-5 text-sm font-semibold tabular-nums text-slate">{i + 1}</span>}
              title={ex?.name}
              subtitle={`${re.sets} × ${re.reps}${ex?.kind === "time" ? " s" : ""} · ${restLabel(re.restSec)}${re.note ? ` · ${re.note}` : ""}`}
            />
          );
        })}
      </Group>

      {own && (
        <button
          onClick={() => { if (confirm(`Delete "${r.name}"?`)) { deleteRoutine(r.id); toast("Routine deleted.", "info"); router.push("/app/training"); } }}
          className="mx-5 mt-6 flex items-center gap-1.5 text-sm font-medium text-danger"
        >
          <Trash2 className="size-4" /> Delete routine
        </button>
      )}

      <div className="sticky bottom-[5.25rem] z-20 mt-8 px-5 md:bottom-[4.75rem]">
        <button
          onClick={() => { if (!busy) startWorkout(r.id); router.push("/app/training/workout"); }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 py-3.5 font-semibold text-white shadow-[0_10px_30px_-12px_rgb(31_82_224/0.7)] hover:bg-blue-700"
        >
          <Play className="size-4 fill-current" /> {busy ? "Resume current workout" : "Start workout"}
        </button>
      </div>
    </div>
  );
}
