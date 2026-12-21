"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { setPTStatus } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { coachClients, coachPTOn, coachPTRequests, coachSessionsOn, currentCoach, roster } from "@/lib/store/coach";
import { classById } from "@/lib/store/selectors";
import { formatTime } from "@/lib/utils";
import { Avatar, DayStrip, Empty, Loading, Pill, SectionLabel, nextDays } from "@/app/app/ui";

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Coach home: the day's classes and PT sessions in one agenda. */
export default function CoachToday() {
  const state = useDemoState();
  const days = useMemo(() => nextDays(7), []);
  const [day, setDay] = useState(0);
  if (!state) return <Loading />;

  const coach = currentCoach(state)!;
  const classes = coachSessionsOn(state, days[day]);
  const pts = coachPTOn(state, days[day]);
  const agenda = [
    ...classes.map((c) => ({ kind: "class" as const, at: c.startsAt, id: c.id })),
    ...pts.map((p) => ({ kind: "pt" as const, at: p.startsAt, id: p.id })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const requests = coachPTRequests(state).length;
  const now = Date.now();

  return (
    <div className="pb-10 pt-14 md:pt-9">
      <header className="flex items-center justify-between px-5">
        <div>
          <p className="text-sm text-slate">{greeting()},</p>
          <h1 className="text-2xl font-semibold tracking-tight text-graphite">{coach.name}</h1>
        </div>
        <Link href="/coach/profile" aria-label="Profile"><Avatar src={coach.photo} name={coach.name} /></Link>
      </header>

      <div className="mx-5 mt-5 grid grid-cols-3 divide-x divide-hairline rounded-xl border border-hairline bg-white py-3 text-center">
        <div><p className="text-xl font-semibold tabular-nums text-graphite">{coachSessionsOn(state, days[0]).length}</p><p className="text-xs text-slate">classes today</p></div>
        <div><p className="text-xl font-semibold tabular-nums text-graphite">{coachPTOn(state, days[0]).length}</p><p className="text-xs text-slate">PT today</p></div>
        <Link href="/coach/requests"><p className="text-xl font-semibold tabular-nums text-blue-600">{requests}</p><p className="text-xs text-slate">requests</p></Link>
      </div>

      <div className="mt-6"><DayStrip days={days} value={day} onChange={setDay} /></div>

      <SectionLabel>{day === 0 ? "Today" : days[day].toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" })}</SectionLabel>
      {agenda.length === 0 ? (
        <Empty>Nothing scheduled. Enjoy the rest day.</Empty>
      ) : (
        <ol className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
          {agenda.map((item) => {
            const past = new Date(item.at).getTime() < now;
            if (item.kind === "class") {
              const session = state.sessions.find((s) => s.id === item.id)!;
              const cls = classById(session.classId);
              const list = roster(state, session.id);
              const marked = list.filter((b) => b.status !== "booked").length;
              return (
                <li key={item.id}>
                  <Link href={`/coach/class/${session.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-paper/70">
                    <span className="w-[4.25rem] shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-graphite">{formatTime(session.startsAt)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-graphite">{cls?.name}</span>
                      <span className="block truncate text-xs text-slate">Class · {list.length}/{session.capacity} booked · {session.room}</span>
                    </span>
                    {past && list.length > 0 ? (marked === list.length ? <Pill tone="green">Done</Pill> : <Pill tone="amber">Attendance</Pill>) : null}
                    <ChevronRight className="size-4 shrink-0 text-slate/50" />
                  </Link>
                </li>
              );
            }
            const pt = state.ptBookings.find((p) => p.id === item.id)!;
            const m = state.members.find((x) => x.id === pt.memberId);
            return (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <span className="w-[4.25rem] shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-graphite">{formatTime(pt.startsAt)}</span>
                <Link href={`/coach/clients/${pt.memberId}`} className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-graphite">PT · {m?.firstName} {m?.lastName}</span>
                  <span className="block truncate text-xs text-slate">{pt.focus} · {pt.durationMin} min</span>
                </Link>
                {pt.status === "completed" ? <Pill tone="green">Done</Pill> : past ? (
                  <button onClick={() => { setPTStatus(pt.id, "completed"); toast("Session marked as done."); }} className="shrink-0 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Done</button>
                ) : <Pill tone="blue">Confirmed</Pill>}
              </li>
            );
          })}
        </ol>
      )}

      <SectionLabel action={<Link href="/coach/clients" className="text-sm font-medium text-blue-600">All</Link>}>My clients</SectionLabel>
      <div className="no-scrollbar flex min-w-0 touch-pan-x gap-4 overflow-x-auto overscroll-x-contain px-5 pb-1">
        {coachClients(state).slice(0, 10).map((m) => (
          <Link key={m.id} href={`/coach/clients/${m.id}`} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center">
            <Avatar name={`${m.firstName} ${m.lastName}`} size={52} />
            <span className="w-full truncate text-xs text-graphite">{m.firstName}</span>
          </Link>
        ))}
      </div>
      <p className="mt-8 px-5 text-center text-[0.7rem] text-slate/80">Coach app demo · sample coaches and members</p>
    </div>
  );
}
