"use client";

import { exerciseById } from "@/data/exercises";
import { computePRs, emptyLoggedExercise, targetReps } from "@/lib/training";
import type { DemoState, LoggedSet, Routine, RoutineExercise, TrainingPlan, WorkoutLog } from "@/types";
import { newId, updateState } from "./demo-store";
import { previousSets } from "./training-selectors";

/**
 * Training writes. Everything persists to localStorage through the shared store:
 *
 *   App       → routines, workout logging, finish & share   → Dashboard: Training (review progress)
 *   Dashboard → assignPlan / reviewLog                       → App: "From your coach" + trainer comments
 */

const now = () => new Date().toISOString();

function withActive(recipe: (log: WorkoutLog, s: DemoState) => WorkoutLog) {
  updateState((s) => (s.activeWorkout ? { ...s, activeWorkout: { ...s.activeWorkout, log: recipe(s.activeWorkout.log, s) } } : s));
}

/* ---------- Workout session ---------- */

/** Start a workout from a routine, or an empty one. Does nothing if one is already running. */
export function startWorkout(routineId?: string) {
  updateState((s) => {
    if (s.activeWorkout) return s;
    const routine = routineId ? s.routines.find((r) => r.id === routineId) : undefined;
    const log: WorkoutLog = {
      id: newId("wl"),
      memberId: s.currentMemberId,
      name: routine?.name ?? "Workout",
      routineId: routine?.id,
      planId: routine?.planId,
      startedAt: now(),
      exercises: (routine?.exercises ?? []).map((re) => emptyLoggedExercise(re.exerciseId, re.sets, re.reps, re.restSec)),
      shared: Boolean(routine?.planId),
    };
    return { ...s, activeWorkout: { log } };
  });
}

export function updateSet(exIdx: number, setIdx: number, patch: Partial<LoggedSet>) {
  withActive((log) => ({
    ...log,
    exercises: log.exercises.map((e, i) => (i !== exIdx ? e : { ...e, sets: e.sets.map((set, j) => (j === setIdx ? { ...set, ...patch } : set)) })),
  }));
}

/**
 * Tick a set. Empty fields take the value shown as a hint (last session, or the
 * target), like native workout apps. Completing a set starts the rest timer.
 */
export function toggleSetDone(exIdx: number, setIdx: number) {
  updateState((s) => {
    const aw = s.activeWorkout;
    if (!aw) return s;
    const le = aw.log.exercises[exIdx];
    const set = le.sets[setIdx];
    const ex = exerciseById(le.exerciseId);
    const done = !set.done;
    let filled = set;
    if (done) {
      const prev = previousSets(s, aw.log.memberId, le.exerciseId)?.[setIdx];
      filled = {
        ...set,
        reps: set.reps ?? prev?.reps ?? targetReps(le.target) ?? null,
        weight: ex?.kind === "weight" ? set.weight ?? prev?.weight ?? null : set.weight,
      };
      if (!filled.reps) return s; // nothing to log yet
    }
    const log = {
      ...aw.log,
      exercises: aw.log.exercises.map((e, i) => (i !== exIdx ? e : { ...e, sets: e.sets.map((x, j) => (j === setIdx ? { ...filled, done } : x)) })),
    };
    const rest = done && le.restSec > 0 ? { endsAt: new Date(Date.now() + le.restSec * 1000).toISOString(), seconds: le.restSec, exerciseId: le.exerciseId } : done ? undefined : aw.rest;
    return { ...s, activeWorkout: { log, rest } };
  });
}

export function addSet(exIdx: number) {
  withActive((log) => ({
    ...log,
    exercises: log.exercises.map((e, i) => {
      if (i !== exIdx) return e;
      const last = e.sets[e.sets.length - 1];
      return { ...e, sets: [...e.sets, { reps: last?.reps ?? null, weight: last?.weight ?? null, done: false }] };
    }),
  }));
}

export function removeSet(exIdx: number, setIdx: number) {
  withActive((log) => ({
    ...log,
    exercises: log.exercises.map((e, i) => (i !== exIdx ? e : { ...e, sets: e.sets.filter((_, j) => j !== setIdx) })),
  }));
}

export function addExerciseToWorkout(exerciseId: string) {
  withActive((log) => ({ ...log, exercises: [...log.exercises, emptyLoggedExercise(exerciseId, 3, undefined, 90)] }));
}

export function removeExerciseFromWorkout(exIdx: number) {
  withActive((log) => ({ ...log, exercises: log.exercises.filter((_, i) => i !== exIdx) }));
}

export function renameWorkout(name: string) {
  withActive((log) => ({ ...log, name }));
}

export function adjustRest(deltaSec: number) {
  updateState((s) => {
    const r = s.activeWorkout?.rest;
    if (!s.activeWorkout || !r) return s;
    const endsAt = new Date(Math.max(Date.now(), new Date(r.endsAt).getTime() + deltaSec * 1000)).toISOString();
    return { ...s, activeWorkout: { ...s.activeWorkout, rest: { ...r, endsAt, seconds: Math.max(0, r.seconds + deltaSec) } } };
  });
}

export function skipRest() {
  updateState((s) => (s.activeWorkout ? { ...s, activeWorkout: { ...s.activeWorkout, rest: undefined } } : s));
}

/** Save the session to history (only exercises with completed sets). Returns the saved log. */
export function finishWorkout(opts: { shared: boolean; note?: string }) {
  let saved: WorkoutLog | null = null;
  updateState((s) => {
    const aw = s.activeWorkout;
    if (!aw) return s;
    const exercises = aw.log.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) }))
      .filter((e) => e.sets.length > 0);
    const log: WorkoutLog = { ...aw.log, exercises, finishedAt: now(), shared: opts.shared, note: opts.note?.trim() || undefined };
    log.prs = computePRs(log, s.workoutLogs);
    saved = log;
    return { ...s, activeWorkout: null, workoutLogs: exercises.length ? [log, ...s.workoutLogs] : s.workoutLogs };
  });
  return saved as WorkoutLog | null;
}

export function discardWorkout() {
  updateState((s) => ({ ...s, activeWorkout: null }));
}

/* ---------- Routines ---------- */

export function saveRoutine(input: { id?: string; name: string; focus?: string; exercises: RoutineExercise[] }) {
  const id = input.id ?? newId("rt");
  updateState((s) => {
    const existing = s.routines.find((r) => r.id === id);
    const routine: Routine = existing
      ? { ...existing, name: input.name, focus: input.focus, exercises: input.exercises, updatedAt: now() }
      : { id, memberId: s.currentMemberId, name: input.name, focus: input.focus, source: "member", exercises: input.exercises, createdAt: now(), updatedAt: now() };
    return { ...s, routines: existing ? s.routines.map((r) => (r.id === id ? routine : r)) : [routine, ...s.routines] };
  });
  return id;
}

export function deleteRoutine(id: string) {
  updateState((s) => ({ ...s, routines: s.routines.filter((r) => !(r.id === id && r.source === "member")) }));
}

/** Copy a (trainer) routine into the member's own routines so it can be edited. */
export function duplicateRoutine(id: string) {
  const copyId = newId("rt");
  updateState((s) => {
    const r = s.routines.find((x) => x.id === id);
    if (!r) return s;
    const copy: Routine = { ...r, id: copyId, name: `${r.name} (copy)`, source: "member", trainerId: undefined, planId: undefined, createdAt: now(), updatedAt: now() };
    return { ...s, routines: [copy, ...s.routines] };
  });
  return copyId;
}

export function setLogShared(logId: string, shared: boolean) {
  updateState((s) => ({ ...s, workoutLogs: s.workoutLogs.map((l) => (l.id === logId ? { ...l, shared } : l)) }));
}

/* ---------- Trainer (dashboard) ---------- */

export function assignPlan(input: {
  memberId: string;
  trainerId: string;
  title: string;
  goal: string;
  weeks: number;
  note?: string;
  routines: { name: string; focus?: string; exercises: RoutineExercise[] }[];
}) {
  const planId = newId("tp");
  updateState((s) => {
    const plan: TrainingPlan = {
      id: planId,
      memberId: input.memberId,
      trainerId: input.trainerId,
      title: input.title,
      goal: input.goal,
      weeks: input.weeks,
      note: input.note,
      startsAt: now(),
      status: "active",
    };
    const routines: Routine[] = input.routines.map((r) => ({
      id: newId("rt"),
      memberId: input.memberId,
      name: r.name,
      focus: r.focus,
      source: "trainer",
      trainerId: input.trainerId,
      planId,
      exercises: r.exercises,
      createdAt: now(),
      updatedAt: now(),
    }));
    return {
      ...s,
      trainingPlans: [plan, ...s.trainingPlans.map((p) => (p.memberId === input.memberId && p.status === "active" ? { ...p, status: "completed" as const } : p))],
      routines: [...routines, ...s.routines],
    };
  });
  return planId;
}

export function reviewLog(logId: string, trainerId: string, comment: string) {
  updateState((s) => ({
    ...s,
    workoutLogs: s.workoutLogs.map((l) => (l.id === logId ? { ...l, review: { trainerId, comment: comment.trim(), at: now() } } : l)),
  }));
}
