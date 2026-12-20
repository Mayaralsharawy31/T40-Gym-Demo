import type { LoggedExercise, Member, Routine, RoutineExercise, TrainingPlan, WorkoutLog } from "@/types";
import { exerciseById, routineTemplates } from "./exercises";
import { computePRs } from "@/lib/training";

/**
 * Training seed: trainer-assigned plans, member routines and ~9 weeks of
 * workout history with realistic progression, so records and charts have data.
 * All sample data.
 */

const DAY = 86_400_000;

function at(base: Date, dayOffset: number, time: string) {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(base.getTime() + dayOffset * DAY);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

const rx = (exerciseId: string, sets: number, reps: string, restSec = 90): RoutineExercise => ({ exerciseId, sets, reps, restSec });

/** Start → end load for each exercise over the seeded period, and the plate step. */
type Prog = { from: number; to: number; step: number };

function roundTo(n: number, step: number) {
  return Math.round(n / step) * step;
}

interface Track {
  memberId: string;
  plan: TrainingPlan;
  routines: Routine[];
  /** weekday (0 = Sun) → routine index */
  schedule: Record<number, number>;
  progress: Record<string, Prog>;
  firstDay: number; // days ago the history starts
  skip: number; // chance to skip a scheduled day
  reviewEvery: number; // trainer reviews every nth session
}

const COMMENTS = [
  "Great control on the eccentric. Add 2.5 kg next week if all sets feel solid.",
  "Nice work. Keep the rest times honest, they matter for this block.",
  "Strong session! Your squat depth looks much better on the video.",
  "Good consistency this week. Let's push the last set a little harder.",
  "Solid. Drop the weight slightly if form breaks on the final reps.",
];

function buildLogs(t: Track, now: Date, rand: () => number): WorkoutLog[] {
  const logs: WorkoutLog[] = [];
  let n = 0;
  for (let d = t.firstDay; d >= 1; d--) {
    const day = new Date(now.getTime() - d * DAY);
    const ri = t.schedule[day.getDay()];
    if (ri === undefined || rand() < t.skip) continue;
    const routine = t.routines[ri];
    const f = Math.floor(((t.firstDay - d) / t.firstDay) * 4) / 4; // steps up roughly every 2 weeks
    const start = at(now, -d, rand() < 0.5 ? "18:30" : "07:15");
    let minutes = 0;
    const exercises: LoggedExercise[] = routine.exercises.map((re) => {
      const ex = exerciseById(re.exerciseId)!;
      const p = t.progress[re.exerciseId] ?? { from: 0, to: 0, step: 1 };
      const load = roundTo(p.from + (p.to - p.from) * f, p.step);
      const target = parseInt(re.reps, 10) || 10;
      minutes += re.sets * (re.restSec / 60 + 0.8);
      return {
        exerciseId: re.exerciseId,
        restSec: re.restSec,
        target: re.reps,
        sets: Array.from({ length: re.sets }, (_, i) => {
          const tired = i === re.sets - 1 && rand() < 0.4 ? 1 + Math.floor(rand() * 2) : 0;
          if (ex.kind === "time") return { reps: load || target, weight: null, done: true };
          if (ex.kind === "bodyweight") return { reps: Math.max(1, Math.round(load) - tired), weight: null, done: true };
          return { reps: target - tired, weight: load, done: true };
        }),
      };
    });
    const finished = new Date(new Date(start).getTime() + Math.round(minutes + 8) * 60_000).toISOString();
    n++;
    const log: WorkoutLog = {
      id: `wl-${t.memberId}-${n}`,
      memberId: t.memberId,
      name: routine.name,
      routineId: routine.id,
      planId: t.plan.id,
      startedAt: start,
      finishedAt: finished,
      exercises,
      shared: true,
    };
    // Coaches have already gone through everything older than ~5 days;
    // the most recent sessions are waiting in the dashboard's review queue.
    if (d > 5) {
      const comment = n % t.reviewEvery === 0 ? COMMENTS[n % COMMENTS.length] : ""; // seen, comment only sometimes
      log.review = { trainerId: t.plan.trainerId, comment, at: at(now, -d + 1, "10:00") };
    }
    log.prs = computePRs(log, logs);
    logs.push(log);
  }
  return logs;
}

export function createTrainingSeed(now: Date, members: Member[], demoMemberId: string, rand: () => number) {
  const routines: Routine[] = [];
  const trainingPlans: TrainingPlan[] = [];
  const workoutLogs: WorkoutLog[] = [];
  const created = at(now, -63, "12:00");

  /* ---- The demo member: a plan from Coach Lina plus her own routine ---- */
  const plan: TrainingPlan = {
    id: "tp-1",
    memberId: demoMemberId,
    trainerId: "tr-lina",
    title: "Lean Strength · Phase 2",
    goal: "Build muscle and get stronger on the main lifts",
    weeks: 12,
    startsAt: at(now, -63, "09:00"),
    note: "Three sessions a week. Log every set so I can adjust your loads.",
    status: "active",
  };
  const planRoutines: Routine[] = [
    { id: "rt-lower", name: "Lower body A", focus: "Strength", exercises: [rx("ex-back-squat", 4, "8", 120), rx("ex-rdl", 3, "10", 90), rx("ex-lunge", 3, "12", 60), rx("ex-hip-thrust", 3, "12", 90)] },
    { id: "rt-upper", name: "Upper body B", focus: "Hypertrophy", exercises: [rx("ex-incline-db", 4, "10", 90), rx("ex-lat-pulldown", 4, "10", 90), rx("ex-seated-row", 3, "12", 75), rx("ex-lateral-raise", 3, "15", 45)] },
    { id: "rt-core", name: "Core & conditioning C", focus: "Conditioning", exercises: [rx("ex-plank", 3, "45", 45), rx("ex-kb-swing", 4, "15", 60), rx("ex-cable-crunch", 3, "15", 45), rx("ex-row-erg", 1, "600", 0)] },
  ].map((r) => ({ ...r, memberId: demoMemberId, source: "trainer" as const, trainerId: plan.trainerId, planId: plan.id, createdAt: created, updatedAt: created }));

  routines.push(...planRoutines, {
    id: "rt-own-1",
    memberId: demoMemberId,
    name: "Quick full body",
    focus: "When short on time",
    source: "member",
    exercises: [rx("ex-goblet-squat", 3, "12", 60), rx("ex-push-up", 3, "10", 60), rx("ex-db-row", 3, "10", 60), rx("ex-plank", 2, "40", 45)],
    createdAt: at(now, -20, "21:00"),
    updatedAt: at(now, -20, "21:00"),
  });
  trainingPlans.push(plan);

  workoutLogs.push(
    ...buildLogs(
      {
        memberId: demoMemberId,
        plan,
        routines: planRoutines,
        schedule: { 6: 0, 1: 1, 3: 2 }, // Sat lower, Mon upper, Wed core
        progress: {
          "ex-back-squat": { from: 45, to: 60, step: 2.5 },
          "ex-rdl": { from: 45, to: 57.5, step: 2.5 },
          "ex-lunge": { from: 8, to: 12, step: 1 },
          "ex-hip-thrust": { from: 60, to: 85, step: 2.5 },
          "ex-incline-db": { from: 10, to: 14, step: 1 },
          "ex-lat-pulldown": { from: 32.5, to: 42.5, step: 2.5 },
          "ex-seated-row": { from: 30, to: 40, step: 2.5 },
          "ex-lateral-raise": { from: 4, to: 6, step: 1 },
          "ex-plank": { from: 30, to: 60, step: 5 },
          "ex-kb-swing": { from: 12, to: 16, step: 4 },
          "ex-cable-crunch": { from: 20, to: 27.5, step: 2.5 },
          "ex-row-erg": { from: 600, to: 600, step: 1 },
        },
        firstDay: 63,
        skip: 0.12,
        reviewEvery: 3,
      },
      now,
      rand,
    ),
  );

  /* ---- Other PT clients, so coaches have progress to review ---- */
  const clients = members.filter((m) => m.id !== demoMemberId && m.trainerId && m.status === "active").slice(0, 6);
  clients.forEach((m, i) => {
    const pair = i % 2 === 0 ? ["tpl-lower", "tpl-upper"] : ["tpl-full", "tpl-core"];
    const p: TrainingPlan = {
      id: `tp-${i + 2}`,
      memberId: m.id,
      trainerId: m.trainerId!,
      title: i % 2 === 0 ? "Strength foundations" : "Fat loss & conditioning",
      goal: i % 2 === 0 ? "Learn the main lifts and build a base" : "Improve fitness and body composition",
      weeks: 8,
      startsAt: at(now, -35 - i * 3, "09:00"),
      status: "active",
    };
    const rs: Routine[] = pair.map((tid, j) => {
      const tpl = routineTemplates.find((x) => x.id === tid)!;
      return { id: `rt-${m.id}-${j}`, memberId: m.id, name: tpl.name, focus: tpl.focus, source: "trainer", trainerId: p.trainerId, planId: p.id, exercises: tpl.exercises, createdAt: p.startsAt, updatedAt: p.startsAt };
    });
    const k = m.gender === "female" ? 0.65 : 1;
    const prog: Record<string, Prog> = {
      "ex-back-squat": { from: 60 * k, to: 75 * k, step: 2.5 },
      "ex-rdl": { from: 60 * k, to: 75 * k, step: 2.5 },
      "ex-lunge": { from: 10 * k, to: 14 * k, step: 1 },
      "ex-hip-thrust": { from: 70 * k, to: 95 * k, step: 2.5 },
      "ex-incline-db": { from: 16 * k, to: 20 * k, step: 1 },
      "ex-lat-pulldown": { from: 45 * k, to: 55 * k, step: 2.5 },
      "ex-seated-row": { from: 45 * k, to: 55 * k, step: 2.5 },
      "ex-lateral-raise": { from: 6 * k, to: 8 * k, step: 1 },
      "ex-goblet-squat": { from: 16 * k, to: 24 * k, step: 2 },
      "ex-push-up": { from: 6, to: 14, step: 1 },
      "ex-db-row": { from: 16 * k, to: 24 * k, step: 2 },
      "ex-kb-swing": { from: 16 * k, to: 20 * k, step: 4 },
      "ex-plank": { from: 30, to: 60, step: 5 },
      "ex-cable-crunch": { from: 25 * k, to: 35 * k, step: 2.5 },
      "ex-row-erg": { from: 600, to: 600, step: 1 },
    };
    routines.push(...rs);
    trainingPlans.push(p);
    workoutLogs.push(
      ...buildLogs(
        { memberId: m.id, plan: p, routines: rs, schedule: i % 2 ? { 0: 0, 3: 1 } : { 1: 0, 4: 1 }, progress: prog, firstDay: 35 + i * 3, skip: 0.15, reviewEvery: 4 + (i % 2) },
        now,
        rand,
      ),
    );
  });

  workoutLogs.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return { routines, trainingPlans, workoutLogs };
}
