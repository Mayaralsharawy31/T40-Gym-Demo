"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Phone } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { exerciseById, routineTemplates } from "@/data/exercises";
import { useDemoState } from "@/lib/store/demo-store";
import { currentCoachId, lastVisit } from "@/lib/store/coach";
import { memberPTBookings, planById } from "@/lib/store/selectors";
import { assignPlan } from "@/lib/store/training-actions";
import { activePlan, finishedLogs, periodStats, planRoutines, planWeek } from "@/lib/store/training-selectors";
import { durationMin, formatVolume, volume } from "@/lib/training";
import { cn, formatDate, formatTime, timeAgo } from "@/lib/utils";
import type { Member } from "@/types";
import { Avatar, Empty, Group, Loading, PageHeader, Pill, SectionLabel, Sheet, Stat, btnPrimary, btnSecondary, fmtDay, inputLight } from "@/app/app/ui";

/** One client: membership, goals, plan, progress and recent workouts. */
export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const state = useDemoState();
  const [assigning, setAssigning] = useState(false);
  if (!state) return <Loading />;
  const m = state.members.find((x) => x.id === id);
  if (!m) return <div className="pb-10"><PageHeader title="Client not found" back="/coach/clients" /></div>;

  const plan = activePlan(state, m.id);
  const routines = planRoutines(state, plan?.id);
  const logs = finishedLogs(state, m.id);
  const month = periodStats(logs, 30);
  const visit = lastVisit(state, m.id);
  const nextPT = memberPTBookings(state, m.id).find((b) => b.trainerId === currentCoachId(state) && b.status === "confirmed" && new Date(b.startsAt).getTime() > Date.now());
  const daysLeft = Math.ceil((new Date(m.membershipEndsAt).getTime() - Date.now()) / 86_400_000);

  return (
    <div className="pb-10">
      <PageHeader title={`${m.firstName} ${m.lastName}`} back="/coach/clients"
        right={<a href={`tel:${m.phone.replace(/\s/g, "")}`} aria-label="Call" className="grid size-9 place-items-center rounded-full text-blue-600 hover:bg-black/5"><Phone className="size-5" /></a>} />

      <div className="mx-5 mt-3 flex items-center gap-3">
        <Avatar name={`${m.firstName} ${m.lastName}`} size={52} />
        <div className="min-w-0 text-sm">
          <p className="text-graphite">{planById(state, m.planId)?.name} · <span className={cn(daysLeft <= 7 && "text-amber-600")}>{daysLeft > 0 ? `${daysLeft} days left` : "expired"}</span></p>
          <p className="text-slate">{visit ? `Last visit ${timeAgo(visit)}` : "No visits yet"} · {m.stats.totalVisits} total</p>
        </div>
        {m.status !== "active" && <Pill tone="amber">{m.status}</Pill>}
      </div>

      {m.goals.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5 px-5">{m.goals.map((g) => <Pill key={g} tone="blue">{g}</Pill>)}</div>
      )}

      <div className="mx-5 mt-5 grid grid-cols-3 gap-3 rounded-xl border border-hairline bg-white p-4">
        <Stat label="Workouts (30d)" value={month.workouts} />
        <Stat label="Volume (30d)" value={formatVolume(month.volume)} />
        <Stat label="Weight" value={`${m.stats.weightKg} kg`} />
      </div>

      {nextPT && <p className="mx-5 mt-3 rounded-xl bg-blue-50 px-4 py-2.5 text-sm text-blue-700">Next PT session: {fmtDay(nextPT.startsAt)} · {formatTime(nextPT.startsAt)}</p>}

      <SectionLabel action={<button onClick={() => setAssigning(true)} className="text-sm font-medium text-blue-600">{plan ? "New plan" : "Assign plan"}</button>}>Training plan</SectionLabel>
      {plan ? (
        <div className="mx-5 rounded-xl border border-hairline bg-white px-4 py-3">
          <p className="font-medium text-graphite">{plan.title}</p>
          <p className="text-sm text-slate">{plan.goal}</p>
          <p className="mt-1 text-xs text-slate">Week {planWeek(plan.startsAt, plan.weeks)} of {plan.weeks} · {routines.map((r) => r.name).join(", ")}</p>
        </div>
      ) : <Empty>No active plan. Assign one and it appears in their app under Training.</Empty>}

      <SectionLabel>Recent workouts</SectionLabel>
      {logs.length === 0 ? <Empty>No workouts logged yet.</Empty> : (
        <Group>
          {logs.slice(0, 6).map((l) => (
            <div key={l.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-graphite">{l.name}</p>
                <p className="truncate text-xs text-slate">{fmtDay(l.startedAt)} · {durationMin(l)} min · {formatVolume(volume(l))}</p>
              </div>
              {l.review ? <Pill tone="green">Reviewed</Pill> : l.shared ? <Pill tone="amber">Shared</Pill> : <Pill>Private</Pill>}
            </div>
          ))}
        </Group>
      )}
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Member since {formatDate(m.joinedAt, { month: "long", year: "numeric" })} · sample data</p>

      <AssignSheet member={m} open={assigning} onClose={() => setAssigning(false)} hasPlan={!!plan} coachId={currentCoachId(state)} />
    </div>
  );
}

function AssignSheet({ member, open, onClose, hasPlan, coachId }: { member: Member; open: boolean; onClose: () => void; hasPlan: boolean; coachId: string }) {
  const [title, setTitle] = useState("Strength block");
  const [goal, setGoal] = useState(member.goals[0] ?? "Build strength");
  const [weeks, setWeeks] = useState(8);
  const [picked, setPicked] = useState<string[]>(["tpl-lower", "tpl-upper"]);

  return (
    <Sheet open={open} onClose={onClose} title={`Plan for ${member.firstName}`}>
      <div className="space-y-3 px-5 pt-4">
        <label className="block"><span className="mb-1 block text-xs font-medium text-slate">Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} className={inputLight} /></label>
        <label className="block"><span className="mb-1 block text-xs font-medium text-slate">Goal</span><input value={goal} onChange={(e) => setGoal(e.target.value)} className={inputLight} /></label>
        <div>
          <p className="mb-1 text-xs font-medium text-slate">Length</p>
          <div className="grid grid-cols-4 gap-2">
            {[4, 6, 8, 12].map((w) => (
              <button key={w} onClick={() => setWeeks(w)} aria-pressed={weeks === w} className={cn("min-h-10 rounded-lg text-sm font-medium", weeks === w ? "bg-blue-600 text-white" : "bg-white text-graphite ring-1 ring-inset ring-hairline")}>{w} wks</button>
            ))}
          </div>
        </div>
        <p className="pt-1 text-xs font-medium text-slate">Workouts ({picked.length})</p>
        <div className="space-y-2">
          {routineTemplates.map((t) => {
            const on = picked.includes(t.id);
            return (
              <button key={t.id} aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                className={cn("w-full rounded-xl bg-white px-4 py-2.5 text-left ring-1 ring-inset", on ? "ring-2 ring-blue-600" : "ring-hairline")}>
                <p className="text-sm font-medium text-graphite">{t.name} <span className="font-normal text-slate">· {t.focus}</span></p>
                <p className="truncate text-xs text-slate">{t.exercises.map((e) => exerciseById(e.exerciseId)?.name).join(", ")}</p>
              </button>
            );
          })}
        </div>
        {hasPlan && <p className="text-xs text-slate">This replaces the current plan.</p>}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button className={btnSecondary} onClick={onClose}>Cancel</button>
          <button className={btnPrimary} disabled={!title.trim() || picked.length === 0} onClick={() => {
            assignPlan({
              memberId: member.id, trainerId: coachId, title: title.trim(), goal: goal.trim(), weeks,
              routines: picked.map((id) => { const t = routineTemplates.find((x) => x.id === id)!; return { name: t.name, focus: t.focus, exercises: t.exercises }; }),
            });
            toast(`Plan sent to ${member.firstName}. It's in their app under Training.`);
            onClose();
          }}>Assign</button>
        </div>
      </div>
    </Sheet>
  );
}
