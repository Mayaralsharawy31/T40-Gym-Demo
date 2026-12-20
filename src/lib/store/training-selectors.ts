import { exerciseById } from "@/data/exercises";
import { bestMetric, heaviestSet, volume } from "@/lib/training";
import type { DemoState, LoggedSet, WorkoutLog } from "@/types";

/** Read-only helpers for the Training section (member app + dashboard). */

export const finishedLogs = (s: DemoState, memberId = s.currentMemberId) =>
  s.workoutLogs.filter((l) => l.memberId === memberId && l.finishedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));

export const activePlan = (s: DemoState, memberId = s.currentMemberId) =>
  s.trainingPlans.find((p) => p.memberId === memberId && p.status === "active");

export const planRoutines = (s: DemoState, planId: string | undefined) => (planId ? s.routines.filter((r) => r.planId === planId) : []);

export const ownRoutines = (s: DemoState, memberId = s.currentMemberId) => s.routines.filter((r) => r.memberId === memberId && r.source === "member");

/** Plan week, 1-based and capped at the plan length. */
export function planWeek(startsAt: string, weeks: number) {
  const w = Math.floor((Date.now() - new Date(startsAt).getTime()) / (7 * 86_400_000)) + 1;
  return Math.min(Math.max(w, 1), weeks);
}

export const lastDoneRoutine = (s: DemoState, routineId: string) =>
  s.workoutLogs.find((l) => l.routineId === routineId && l.finishedAt);

/** Sets from the most recent finished session that included this exercise. */
export function previousSets(s: DemoState, memberId: string, exerciseId: string): LoggedSet[] | undefined {
  for (const l of finishedLogs(s, memberId)) {
    const e = l.exercises.find((x) => x.exerciseId === exerciseId);
    if (e) return e.sets;
  }
  return undefined;
}

export interface ExercisePoint {
  logId: string;
  date: string;
  best: number;
  heaviest?: LoggedSet;
  sets: LoggedSet[];
}

/** Every finished session of one exercise, oldest first. */
export function exerciseHistory(s: DemoState, memberId: string, exerciseId: string): ExercisePoint[] {
  const ex = exerciseById(exerciseId);
  return finishedLogs(s, memberId)
    .flatMap((l) => l.exercises.filter((e) => e.exerciseId === exerciseId).map((e) => ({ logId: l.id, date: l.startedAt, best: bestMetric(ex, e.sets), heaviest: heaviestSet(e.sets), sets: e.sets })))
    .reverse();
}

export interface PersonalRecord {
  exerciseId: string;
  best: number;
  date: string;
  heaviest?: LoggedSet;
  sessions: number;
  /** change since the first logged session, same unit as `best` */
  gain: number;
}

export function personalRecords(s: DemoState, memberId = s.currentMemberId): PersonalRecord[] {
  const ids = [...new Set(finishedLogs(s, memberId).flatMap((l) => l.exercises.map((e) => e.exerciseId)))];
  return ids
    .map((id) => {
      const hist = exerciseHistory(s, memberId, id);
      const top = hist.reduce((a, b) => (b.best > a.best ? b : a), hist[0]);
      const heaviest = hist.map((h) => h.heaviest).filter(Boolean).sort((a, b) => (b!.weight ?? 0) - (a!.weight ?? 0))[0];
      return { exerciseId: id, best: top.best, date: top.date, heaviest, sessions: hist.length, gain: top.best - hist[0].best };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function periodStats(logs: WorkoutLog[], sinceDays: number) {
  const since = Date.now() - sinceDays * 86_400_000;
  const inRange = logs.filter((l) => new Date(l.startedAt).getTime() >= since);
  return {
    workouts: inRange.length,
    volume: inRange.reduce((n, l) => n + volume(l), 0),
    prs: inRange.reduce((n, l) => n + (l.prs?.length ?? 0), 0),
  };
}

/** Shared sessions the trainer has not commented on yet. */
export const logsToReview = (s: DemoState, trainerId?: string) =>
  s.workoutLogs
    .filter((l) => l.finishedAt && l.shared && !l.review)
    .filter((l) => !trainerId || s.trainingPlans.some((p) => p.memberId === l.memberId && p.trainerId === trainerId))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

/** The plan routine done longest ago (or never): the natural next session. */
export function nextPlanRoutine(s: DemoState, memberId = s.currentMemberId) {
  const plan = activePlan(s, memberId);
  const rs = planRoutines(s, plan?.id);
  if (!rs.length) return undefined;
  const last = (id: string) => lastDoneRoutine(s, id)?.startedAt ?? "";
  return [...rs].sort((a, b) => last(a.id).localeCompare(last(b.id)))[0];
}
