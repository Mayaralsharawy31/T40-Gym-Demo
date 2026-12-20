import { exerciseById } from "@/data/exercises";
import type { Exercise, LoggedExercise, LoggedSet, WorkoutLog } from "@/types";

/**
 * Pure training maths, shared by the seed data, the member app and the
 * dashboard: estimated one-rep max, personal records, volume and progression.
 */

/** Epley estimate of a one-rep max. */
export const e1rm = (weight: number, reps: number) => (reps <= 1 ? weight : weight * (1 + reps / 30));

const completed = (sets: LoggedSet[]) => sets.filter((s) => s.done && (s.reps ?? 0) > 0);

/**
 * The number that defines "better" for an exercise:
 * est. 1RM (kg) for weighted lifts, reps for bodyweight moves, seconds for timed ones.
 */
export function bestMetric(ex: Exercise | undefined, sets: LoggedSet[]): number {
  const done = completed(sets);
  if (!done.length || !ex) return 0;
  if (ex.kind === "weight") return Math.max(...done.map((s) => e1rm(s.weight ?? 0, s.reps ?? 0)));
  return Math.max(...done.map((s) => s.reps ?? 0));
}

export const metricLabel = (ex: Exercise | undefined) =>
  ex?.kind === "weight" ? "Est. 1RM" : ex?.kind === "time" ? "Longest hold" : "Most reps";

export const metricUnit = (ex: Exercise | undefined) => (ex?.kind === "weight" ? "kg" : ex?.kind === "time" ? "s" : "reps");

/** Heaviest completed set (weight lifts only). */
export function heaviestSet(sets: LoggedSet[]): LoggedSet | undefined {
  return completed(sets)
    .filter((s) => s.weight != null)
    .sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0) || (b.reps ?? 0) - (a.reps ?? 0))[0];
}

/** Total kg moved in a session (weight × reps of completed sets). */
export function volume(log: Pick<WorkoutLog, "exercises">) {
  return log.exercises.reduce(
    (sum, e) => sum + completed(e.sets).reduce((s, set) => s + (set.weight ?? 0) * (set.reps ?? 0), 0),
    0,
  );
}

export const completedSets = (log: Pick<WorkoutLog, "exercises">) => log.exercises.reduce((n, e) => n + completed(e.sets).length, 0);

export function durationMin(log: Pick<WorkoutLog, "startedAt" | "finishedAt">) {
  if (!log.finishedAt) return 0;
  return Math.max(1, Math.round((new Date(log.finishedAt).getTime() - new Date(log.startedAt).getTime()) / 60_000));
}

/** Exercise ids where `log` beats every earlier finished session of the same member. */
export function computePRs(log: WorkoutLog, history: WorkoutLog[]): string[] {
  const earlier = history.filter((h) => h.memberId === log.memberId && h.finishedAt && h.id !== log.id && h.startedAt < log.startedAt);
  const prs: string[] = [];
  for (const le of log.exercises) {
    const ex = exerciseById(le.exerciseId);
    const now = bestMetric(ex, le.sets);
    if (!now) continue;
    const before = earlier.flatMap((h) => h.exercises.filter((e) => e.exerciseId === le.exerciseId));
    if (!before.length) continue; // first time is a baseline, not a record
    const prev = Math.max(...before.map((e) => bestMetric(ex, e.sets)));
    if (now > prev + 0.01) prs.push(le.exerciseId);
  }
  return prs;
}

/** Format a set for display, e.g. "50 kg × 8", "12 reps", "45 s". */
export function formatSet(ex: Exercise | undefined, set: Pick<LoggedSet, "reps" | "weight">) {
  if (set.reps == null) return "–";
  if (ex?.kind === "time") return `${set.reps} s`;
  if (ex?.kind === "bodyweight") return set.weight ? `+${set.weight} kg × ${set.reps}` : `${set.reps} reps`;
  return `${set.weight ?? 0} kg × ${set.reps}`;
}

export const formatKg = (n: number) => `${Math.round(n * 10) / 10} kg`;

export function formatVolume(kg: number) {
  return kg >= 10_000 ? `${(kg / 1000).toFixed(1)} t` : `${Math.round(kg).toLocaleString("en-US")} kg`;
}

/** First number in a target like "8-10" → 8, used to prefill reps. */
export const targetReps = (target: string | undefined) => {
  const n = parseInt(String(target ?? ""), 10);
  return Number.isFinite(n) ? n : null;
};

export function emptyLoggedExercise(exerciseId: string, sets = 3, target?: string, restSec = 90): LoggedExercise {
  return { exerciseId, restSec, target, sets: Array.from({ length: sets }, () => ({ reps: null, weight: null, done: false })) };
}

/** Compact set summary: identical sets are grouped, e.g. "3 × 57.5 kg × 8 · 55 kg × 7". */
export function summarizeSets(ex: Exercise | undefined, sets: Pick<LoggedSet, "reps" | "weight">[]) {
  const groups: { text: string; n: number }[] = [];
  for (const s of sets) {
    const text = formatSet(ex, s);
    const last = groups[groups.length - 1];
    if (last && last.text === text) last.n++;
    else groups.push({ text, n: 1 });
  }
  return groups.map((g) => (g.n > 1 ? `${g.n} × ${g.text}` : g.text)).join(" · ");
}
