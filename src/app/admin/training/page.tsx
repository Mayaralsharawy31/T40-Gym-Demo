"use client";

import { useMemo, useState } from "react";
import { ClipboardCheck, MessageSquare, Plus, Trophy, X } from "lucide-react";
import { LineChart } from "@/components/charts/LineChart";
import { toast } from "@/components/shared/Toaster";
import { Avatar, Badge, Button, Card, CardBody, CardHeader, CardTitle, Field, Input, Select, Skeleton, Textarea } from "@/components/ui";
import { exerciseById, routineTemplates } from "@/data/exercises";
import { trainers } from "@/data/gym";
import { useDemoState } from "@/lib/store/demo-store";
import { hasPermission, trainerById } from "@/lib/store/selectors";
import { assignPlan, reviewLog } from "@/lib/store/training-actions";
import { activePlan, exerciseHistory, finishedLogs, logsToReview, periodStats, planRoutines, planWeek } from "@/lib/store/training-selectors";
import { completedSets, durationMin, formatSet, formatVolume, metricLabel, metricUnit, summarizeSets, volume } from "@/lib/training";
import { cn, initials, timeAgo } from "@/lib/utils";
import type { DemoState, WorkoutLog } from "@/types";

const QUICK = ["Great session, keep it up!", "Add 2.5 kg next time if form stays solid.", "Watch your rest times, keep them consistent.", "Nice PR! Let's consolidate this load next week."];
const r1 = (n: number) => Math.round(n * 10) / 10;
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/**
 * Coaches' view of the Training section: review workouts members shared,
 * follow each client's progress and assign training plans to the member app.
 */
export default function AdminTraining() {
  const state = useDemoState();
  const [coach, setCoach] = useState<string>("all");
  const [memberId, setMemberId] = useState<string | null>(null);
  const [logId, setLogId] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);

  if (!state) {
    return <div className="grid gap-4 p-6 md:p-10 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72" />)}</div>;
  }
  if (!hasPermission(state, "pt.manage")) {
    return <div className="p-10 text-steel-300">Your role does not include personal training.</div>;
  }

  const trainerFilter = coach === "all" ? undefined : coach;
  const review = logsToReview(state, trainerFilter);
  const clients = state.trainingPlans
    .filter((p) => p.status === "active" && (!trainerFilter || p.trainerId === trainerFilter))
    .map((p) => ({ plan: p, member: state.members.find((m) => m.id === p.memberId)! }))
    .filter((c) => c.member);
  const selectedMember = memberId ?? clients[0]?.member.id ?? null;
  const openLog = logId ? state.workoutLogs.find((l) => l.id === logId) : undefined;

  return (
    <div className="p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-eyebrow">Personal training</p>
          <h1 className="text-display mt-2 text-5xl">Training plans</h1>
          <p className="mt-2 text-sm text-steel-300">Workouts members log in the app and share with their coach appear here.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={coach} onChange={(e) => { setCoach(e.target.value); setMemberId(null); setLogId(null); }} aria-label="Coach" className="h-11 w-48 py-0">
            <option value="all">All coaches</option>
            {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Button icon={<Plus className="size-4" />} onClick={() => setAssigning(true)}>Assign plan</Button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>To review</CardTitle>
              <Badge tone={review.length ? "warning" : "success"}>{review.length} shared</Badge>
            </CardHeader>
            <CardBody className="max-h-80 space-y-1 overflow-y-auto px-3">
              {review.length === 0 && <p className="px-2 text-sm text-steel-400">All shared workouts are reviewed.</p>}
              {review.slice(0, 20).map((l) => {
                const m = state.members.find((x) => x.id === l.memberId);
                return (
                  <button
                    key={l.id}
                    onClick={() => { setLogId(l.id); setMemberId(l.memberId); }}
                    className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/5", logId === l.id && "bg-blue-500/10 ring-1 ring-blue-500/30")}
                  >
                    <Avatar initials={m ? initials(m.firstName, m.lastName) : "?"} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{m?.firstName} {m?.lastName}</span>
                      <span className="block truncate text-xs text-steel-400">{l.name} · {timeAgo(l.startedAt)}</span>
                    </span>
                    {!!l.prs?.length && <Badge tone="amber">{l.prs.length} PR</Badge>}
                  </button>
                );
              })}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Clients with a plan</CardTitle><span className="text-xs text-steel-400">{clients.length}</span></CardHeader>
            <CardBody className="space-y-1 px-3">
              {clients.map(({ plan, member }) => {
                const last = finishedLogs(state, member.id)[0];
                const recent = periodStats(finishedLogs(state, member.id), 14).workouts;
                return (
                  <button
                    key={plan.id}
                    onClick={() => { setMemberId(member.id); setLogId(null); }}
                    className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/5", selectedMember === member.id && !logId && "bg-blue-500/10 ring-1 ring-blue-500/30")}
                  >
                    <Avatar initials={initials(member.firstName, member.lastName)} size="sm" accent={member.id === state.currentMemberId ? "blue" : undefined} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{member.firstName} {member.lastName}</span>
                      <span className="block truncate text-xs text-steel-400">{plan.title} · {trainerById(plan.trainerId)?.name}</span>
                    </span>
                    <span className="text-right text-xs text-steel-400">
                      <span className={cn("block font-semibold", recent >= 4 ? "text-success" : recent >= 2 ? "text-bone" : "text-warning")}>{recent} in 2 wks</span>
                      {last ? timeAgo(last.startedAt) : "no logs"}
                    </span>
                  </button>
                );
              })}
            </CardBody>
          </Card>
        </div>

        <div className="min-w-0">
          {openLog ? (
            <LogReview key={openLog.id} state={state} log={openLog} onClose={() => setLogId(null)} onNext={() => setLogId(review.find((l) => l.id !== openLog.id)?.id ?? null)} />
          ) : selectedMember ? (
            <ClientProgress key={selectedMember} state={state} memberId={selectedMember} onOpenLog={setLogId} />
          ) : (
            <Card><CardBody className="text-steel-400">No clients with an active plan for this coach.</CardBody></Card>
          )}
        </div>
      </div>

      {assigning && (
        <AssignPlan
          state={state}
          defaultMember={selectedMember ?? undefined}
          defaultCoach={trainerFilter}
          onClose={() => setAssigning(false)}
          onDone={(mid) => { setAssigning(false); setMemberId(mid); setLogId(null); }}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */

function LogReview({ state, log, onClose, onNext }: { state: DemoState; log: WorkoutLog; onClose: () => void; onNext: () => void }) {
  const m = state.members.find((x) => x.id === log.memberId);
  const plan = state.trainingPlans.find((p) => p.id === log.planId) ?? activePlan(state, log.memberId);
  const trainerId = plan?.trainerId ?? m?.trainerId ?? "tr-lina";
  const [comment, setComment] = useState(log.review?.comment ?? "");

  return (
    <Card>
      <CardHeader className="items-start">
        <div>
          <p className="text-xs text-steel-400">{m?.firstName} {m?.lastName} · {fmtDay(log.startedAt)}</p>
          <h2 className="mt-1 text-xl font-semibold">{log.name}</h2>
        </div>
        <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-steel-300 hover:bg-white/5"><X className="size-4" /></button>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-4 gap-4 rounded-xl border border-line bg-ink-800 p-4">
          {[["Duration", `${durationMin(log)} min`], ["Sets", completedSets(log)], ["Volume", formatVolume(volume(log))], ["Records", log.prs?.length ?? 0]].map(([k, v]) => (
            <div key={k as string}><p className="text-xs text-steel-400">{k}</p><p className="mt-1 text-lg font-semibold tabular-nums">{v}</p></div>
          ))}
        </div>
        {log.note && <p className="mt-4 text-sm italic text-steel-300">Member note: “{log.note}”</p>}

        <div className="mt-5 divide-y divide-line rounded-xl border border-line">
          {log.exercises.map((le, i) => {
            const ex = exerciseById(le.exerciseId);
            return (
              <div key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3">
                <p className="w-48 shrink-0 text-sm font-medium">
                  {ex?.name} {log.prs?.includes(le.exerciseId) && <Trophy className="ml-1 inline size-3.5 text-amber-400" aria-label="Personal record" />}
                </p>
                <p className="text-sm tabular-nums text-steel-300">{summarizeSets(ex, le.sets)}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <Field label={`Feedback from ${trainerById(trainerId)?.name ?? "coach"}`}>
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a short note. The member sees it under this workout in the app." className="min-h-24" />
          </Field>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button key={q} onClick={() => setComment(q)} className="rounded-full border border-line px-3 py-1 text-xs text-steel-300 hover:border-blue-500/50 hover:text-bone">{q}</button>
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            <Button
              icon={<MessageSquare className="size-4" />}
              disabled={!comment.trim()}
              onClick={() => { reviewLog(log.id, trainerId, comment); toast(`Feedback sent to ${m?.firstName}.`); onNext(); }}
            >
              {log.review ? "Update feedback" : "Send feedback"}
            </Button>
            <Button variant="ghost" onClick={onNext}>Skip</Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

/* ---------------------------------------------------------------------- */

function ClientProgress({ state, memberId, onOpenLog }: { state: DemoState; memberId: string; onOpenLog: (id: string) => void }) {
  const m = state.members.find((x) => x.id === memberId)!;
  const plan = activePlan(state, memberId);
  const logs = finishedLogs(state, memberId);
  const stats = periodStats(logs, 30);
  const tracked = useMemo(() => {
    const ids = [...new Set(logs.flatMap((l) => l.exercises.map((e) => e.exerciseId)))];
    return ids.filter((id) => exerciseById(id)?.kind === "weight");
  }, [logs]);
  const [exId, setExId] = useState<string | undefined>(undefined);
  const chosen = exId ?? tracked[0];
  const ex = chosen ? exerciseById(chosen) : undefined;
  const hist = chosen ? exerciseHistory(state, memberId, chosen) : [];

  return (
    <div className="space-y-4">
      <Card>
        <CardBody className="flex flex-wrap items-center gap-5">
          <Avatar initials={initials(m.firstName, m.lastName)} size="lg" accent="blue" />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold">{m.firstName} {m.lastName}</h2>
            <p className="text-sm text-steel-300">
              {plan ? <>{plan.title} · {trainerById(plan.trainerId)?.name} · week {planWeek(plan.startsAt, plan.weeks)} of {plan.weeks}</> : "No active plan"}
            </p>
            {plan && <p className="mt-1 text-xs text-steel-400">Goal: {plan.goal}</p>}
          </div>
          <div className="grid grid-cols-3 gap-6 text-right">
            {[["Workouts · 30d", stats.workouts], ["Volume · 30d", formatVolume(stats.volume)], ["Records · 30d", stats.prs]].map(([k, v]) => (
              <div key={k as string}><p className="text-xs text-steel-400">{k}</p><p className="mt-1 text-lg font-semibold tabular-nums">{v}</p></div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Progression{ex ? ` · ${metricLabel(ex)}` : ""}</CardTitle>
          {tracked.length > 0 && (
            <Select value={chosen} onChange={(e) => setExId(e.target.value)} aria-label="Exercise" className="h-9 w-56 py-0 text-sm">
              {tracked.map((id) => <option key={id} value={id}>{exerciseById(id)?.name}</option>)}
            </Select>
          )}
        </CardHeader>
        <CardBody>
          <LineChart theme="dark" height={220} unit={metricUnit(ex)} points={hist.map((h) => ({ date: h.date, value: r1(h.best), detail: h.heaviest ? formatSet(ex, h.heaviest) : undefined }))} />
        </CardBody>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Plan routines</CardTitle><span className="text-xs text-steel-400">visible in the member app</span></CardHeader>
          <CardBody className="space-y-4">
            {planRoutines(state, plan?.id).map((r) => (
              <div key={r.id}>
                <p className="text-sm font-medium">{r.name}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-steel-400">{r.exercises.map((e) => `${exerciseById(e.exerciseId)?.name} ${e.sets}×${e.reps}`).join(" · ")}</p>
              </div>
            ))}
            {!plan && <p className="text-sm text-steel-400">Assign a plan to get started.</p>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent workouts</CardTitle><ClipboardCheck className="size-4 text-steel-400" /></CardHeader>
          <CardBody className="space-y-1 px-3">
            {logs.slice(0, 7).map((l) => (
              <button key={l.id} onClick={() => onOpenLog(l.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{l.name}</span>
                  <span className="block text-xs text-steel-400">{fmtDay(l.startedAt)} · {formatVolume(volume(l))}</span>
                </span>
                {!!l.prs?.length && <Badge tone="amber">{l.prs.length} PR</Badge>}
                {l.review ? <Badge tone="success">Reviewed</Badge> : l.shared ? <Badge tone="warning">To review</Badge> : <Badge>Private</Badge>}
              </button>
            ))}
            {logs.length === 0 && <p className="px-2 text-sm text-steel-400">No workouts logged yet.</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */

function AssignPlan({ state, defaultMember, defaultCoach, onClose, onDone }: { state: DemoState; defaultMember?: string; defaultCoach?: string; onClose: () => void; onDone: (memberId: string) => void }) {
  const members = state.members.filter((m) => m.status === "active").sort((a, b) => a.firstName.localeCompare(b.firstName));
  const [memberId, setMemberId] = useState(defaultMember ?? members[0]?.id);
  const member = state.members.find((m) => m.id === memberId);
  const [trainerId, setTrainerId] = useState(defaultCoach ?? member?.trainerId ?? trainers[0].id);
  const [title, setTitle] = useState("Strength block");
  const [goal, setGoal] = useState("Build strength on the main lifts");
  const [weeks, setWeeks] = useState(8);
  const [note, setNote] = useState("");
  const [picked, setPicked] = useState<string[]>(["tpl-lower", "tpl-upper"]);
  const current = activePlan(state, memberId);

  function submit() {
    if (!memberId || !title.trim() || picked.length === 0) return;
    assignPlan({
      memberId,
      trainerId,
      title: title.trim(),
      goal: goal.trim(),
      weeks,
      note: note.trim() || undefined,
      routines: picked.map((id) => {
        const t = routineTemplates.find((x) => x.id === id)!;
        return { name: t.name, focus: t.focus, exercises: t.exercises };
      }),
    });
    toast(`Plan assigned to ${member?.firstName}. It is now in their app under Training.`);
    onDone(memberId);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Assign plan">
      <button aria-label="Close" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-card border border-line bg-ink-800 p-6 shadow-2xl animate-fade-up">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">Assign a training plan</h2>
            <p className="mt-1 text-sm text-steel-400">The routines appear in the member app under Training → From your coach.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-steel-300 hover:bg-white/5"><X className="size-4" /></button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Member" hint={current ? `Replaces the current plan “${current.title}”.` : undefined}>
            <Select value={memberId} onChange={(e) => { setMemberId(e.target.value); const mm = state.members.find((x) => x.id === e.target.value); if (mm?.trainerId && !defaultCoach) setTrainerId(mm.trainerId); }}>
              {members.map((m) => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}{m.id === state.currentMemberId ? " (demo member)" : ""}</option>)}
            </Select>
          </Field>
          <Field label="Coach">
            <Select value={trainerId} onChange={(e) => setTrainerId(e.target.value)}>
              {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
          <Field label="Plan title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Length (weeks)"><Input type="number" min={1} max={24} value={weeks} onChange={(e) => setWeeks(Number(e.target.value) || 1)} /></Field>
          <div className="sm:col-span-2"><Field label="Goal"><Input value={goal} onChange={(e) => setGoal(e.target.value)} /></Field></div>
          <div className="sm:col-span-2"><Field label="Note to member (optional)"><Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" placeholder="e.g. Three sessions a week, log every set." /></Field></div>
        </div>

        <p className="mt-6 text-xs font-medium uppercase tracking-wider text-steel-300">Routines ({picked.length})</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {routineTemplates.map((t) => {
            const on = picked.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                aria-pressed={on}
                className={cn("rounded-xl border p-3 text-left transition-colors", on ? "border-blue-500/60 bg-blue-500/10" : "border-line hover:border-line-strong")}
              >
                <p className="text-sm font-medium">{t.name} <span className="text-steel-400">· {t.focus}</span></p>
                <p className="mt-1 text-xs leading-relaxed text-steel-400">{t.exercises.map((e) => exerciseById(e.exerciseId)?.name).join(", ")}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={!title.trim() || picked.length === 0}>Assign plan</Button>
        </div>
      </div>
    </div>
  );
}
