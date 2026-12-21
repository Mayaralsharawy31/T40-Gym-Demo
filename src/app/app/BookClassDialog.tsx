"use client";

import { useState } from "react";
import { CalendarCheck, CheckCircle2, Clock, MapPin } from "lucide-react";
import { planIncludesClasses } from "@/components/site/plans";
import { bookSession } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { classById, currentMember, memberBookings, planById, spotsLeft, trainerById } from "@/lib/store/selectors";
import { cn, formatTime } from "@/lib/utils";
import { btnPrimary, btnSecondary, fmtDay } from "./ui";

/**
 * Class booking with a confirmation dialog. Call `ask(sessionId)` from any
 * Book button and render `dialog`. Step 1 asks to confirm; step 2 confirms the
 * booking and says how many spots are left and how many classes the member
 * has coming up.
 */
export function useBookClass() {
  const state = useDemoState();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const close = () => { setSessionId(null); setDone(false); };

  const session = state && sessionId ? state.sessions.find((s) => s.id === sessionId) : undefined;
  let dialog: React.ReactNode = null;

  if (state && session) {
    const cls = classById(session.classId);
    const coach = trainerById(session.trainerId);
    const left = spotsLeft(state, session);
    const me = currentMember(state)!;
    const plan = planById(state, me.planId);
    const upcoming = memberBookings(state).filter((b) => b.booking.status === "booked" && new Date(b.session.startsAt).getTime() > Date.now()).length;

    dialog = (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-6" role="alertdialog" aria-modal="true" aria-labelledby="book-title">
        <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={close} />
        <div className="relative w-full max-w-[340px] rounded-2xl bg-white p-5 text-center shadow-2xl animate-fade-up">
          <span className={cn("mx-auto grid size-12 place-items-center rounded-full", done ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600")}>
            {done ? <CheckCircle2 className="size-6" /> : <CalendarCheck className="size-6" />}
          </span>
          <h2 id="book-title" className="mt-3 text-lg font-semibold text-graphite">{done ? "You're booked!" : `Book ${cls?.name}?`}</h2>

          <div className="mt-3 space-y-1.5 rounded-xl bg-paper px-4 py-3 text-left text-sm text-graphite">
            {done && <p className="font-semibold">{cls?.name}</p>}
            <p className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-slate" />{fmtDay(session.startsAt)} · {formatTime(session.startsAt)} · {cls?.durationMin} min</p>
            <p className="flex items-center gap-2"><MapPin className="size-4 shrink-0 text-slate" />{session.room} · {coach?.name}</p>
          </div>

          {done ? (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-hairline px-3 py-2.5">
                <p className="text-2xl font-semibold tabular-nums text-graphite">{left}</p>
                <p className="text-xs text-slate">{left === 1 ? "spot" : "spots"} left in this class</p>
              </div>
              <div className="rounded-xl border border-hairline px-3 py-2.5">
                <p className="text-2xl font-semibold tabular-nums text-graphite">{upcoming}</p>
                <p className="text-xs text-slate">{upcoming === 1 ? "class" : "classes"} booked ahead</p>
              </div>
            </div>
          ) : (
            <p className={cn("mt-3 text-sm", left <= 3 ? "font-medium text-amber-600" : "text-slate")}>
              {left} of {session.capacity} spots left
            </p>
          )}
          {plan && (
            <p className="mt-3 text-xs text-slate">
              {planIncludesClasses(plan) ? `Unlimited group classes on ${plan.name}` : `Classes are not included in ${plan.name}. Pay at the front desk.`}
            </p>
          )}

          <div className="mt-5 grid gap-2">
            {done ? (
              <button className={btnPrimary} onClick={close}>Done</button>
            ) : (
              <>
                <button className={btnPrimary} disabled={left === 0} onClick={() => { bookSession(session.id); setDone(true); }}>
                  {left === 0 ? "Class is full" : "Confirm booking"}
                </button>
                <button className={btnSecondary} onClick={close}>Not now</button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return { ask: (id: string) => { setDone(false); setSessionId(id); }, dialog };
}
