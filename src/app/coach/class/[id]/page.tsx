"use client";

import { useParams } from "next/navigation";
import { Check, Clock, MapPin, X } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { setBookingStatus } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { attendeeName, roster } from "@/lib/store/coach";
import { classById } from "@/lib/store/selectors";
import { cn, formatTime } from "@/lib/utils";
import { Avatar, Empty, Loading, PageHeader, SectionLabel, btnSecondary, fmtDay } from "@/app/app/ui";

/** Class roster: tick members off as they arrive, or mark no-shows. */
export default function ClassAttendance() {
  const { id } = useParams<{ id: string }>();
  const state = useDemoState();
  if (!state) return <Loading />;
  const session = state.sessions.find((s) => s.id === id);
  if (!session) return <div className="pb-10"><PageHeader title="Class not found" back="/coach" /></div>;

  const cls = classById(session.classId);
  const list = roster(state, session.id);
  const present = list.filter((b) => b.status === "attended").length;
  const started = new Date(session.startsAt).getTime() - 30 * 60_000 < Date.now();

  return (
    <div className="pb-10">
      <PageHeader title={cls?.name ?? "Class"} back="/coach" subtitle={`${fmtDay(session.startsAt)} · ${formatTime(session.startsAt)}`} />
      <div className="mx-5 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate">
        <span className="flex items-center gap-1.5"><Clock className="size-4" />{cls?.durationMin} min</span>
        <span className="flex items-center gap-1.5"><MapPin className="size-4" />{session.room}</span>
        <span>{list.length} of {session.capacity} booked</span>
      </div>

      <SectionLabel action={list.length > 0 ? <span className="text-sm text-slate">{present} present</span> : undefined}>Attendance</SectionLabel>
      {!started && list.length > 0 && <p className="mx-5 mb-2 text-xs text-slate">You can take attendance from 30 minutes before the class.</p>}
      {list.length === 0 ? <Empty>No bookings yet.</Empty> : (
        <ul className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
          {list.map((b) => {
            const who = attendeeName(state, b.memberId);
            return (
              <li key={b.id} className="flex items-center gap-3 px-4 py-2.5">
                <Avatar name={who.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-graphite">{who.name}{b.memberId === state.currentMemberId && <span className="ml-1.5 text-xs font-normal text-slate">(demo member)</span>}</p>
                  <p className={cn("text-xs", b.status === "no-show" ? "font-medium text-red-600" : b.status === "attended" ? "text-emerald-600" : "text-slate")}>{b.status === "no-show" ? "No-show" : b.status === "attended" ? "Present" : who.guest ? "Free trial guest" : "Member"}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button aria-label="Mark no-show" disabled={!started} onClick={() => setBookingStatus(b.id, b.status === "no-show" ? "booked" : "no-show")}
                    className={cn("grid size-9 place-items-center rounded-full ring-1 ring-inset transition-colors disabled:opacity-30", b.status === "no-show" ? "bg-red-600 text-white ring-red-600" : "text-slate ring-hairline")}>
                    <X className="size-4" />
                  </button>
                  <button aria-label="Mark present" disabled={!started} onClick={() => setBookingStatus(b.id, b.status === "attended" ? "booked" : "attended")}
                    className={cn("grid size-9 place-items-center rounded-full ring-1 ring-inset transition-colors disabled:opacity-30", b.status === "attended" ? "bg-emerald-600 text-white ring-emerald-600" : "text-slate ring-hairline")}>
                    <Check className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {started && list.some((b) => b.status === "booked") && (
        <div className="mt-4 px-5">
          <button className={cn(btnSecondary, "w-full")} onClick={() => { list.filter((b) => b.status === "booked").forEach((b) => setBookingStatus(b.id, "attended")); toast("Everyone marked present."); }}>
            Mark everyone else present
          </button>
        </div>
      )}
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Attendance shows in the member&apos;s bookings and the dashboard</p>
    </div>
  );
}
