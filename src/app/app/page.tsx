"use client";

import { useMemo } from "react";
import { Bell, CalendarPlus, Check, Flame, QrCode, RefreshCw, Tag, UserCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Avatar, Badge, Card, Skeleton } from "@/components/ui";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { SmartLink } from "@/components/shared/SmartLink";
import { toast } from "@/components/shared/Toaster";
import { bookSession, cancelBooking } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import {
  classById, currentMember, isBookedBy, memberOffers, planById, spotsLeft, trainerById, upcomingSessions, weeklyAttendance,
} from "@/lib/store/selectors";
import { cn, formatDate, formatTime, formatWeekday, initials } from "@/lib/utils";

const quickActions = [
  { href: "/app/book", label: "Book a class", icon: CalendarPlus },
  { href: "/app/personal-training", label: "Personal training", icon: UserCheck },
  { href: "/app/membership", label: "Renew membership", icon: RefreshCw },
];

/** Member app home. Reads and writes the shared store. */
export default function MemberHome() {
  const state = useDemoState();

  const upcoming = useMemo(() => (state ? upcomingSessions(state).slice(0, 6) : []), [state]);

  if (!state) {
    return (
      <div className="space-y-4 p-5 pt-14 md:pt-8">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-44" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const daysLeft = Math.ceil((new Date(me.membershipEndsAt).getTime() - Date.now()) / 86_400_000);
  const week = weeklyAttendance(state);
  const visitsThisWeek = week.filter((d) => d.visited).length;
  const offers = memberOffers(state).filter((o) => o.audience === "members");

  return (
    <div className="space-y-7 px-5 pb-8 pt-14 md:pt-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar initials={initials(me.firstName, me.lastName)} accent="blue" />
          <div>
            <p className="text-xs text-steel-300">Welcome back</p>
            <p className="font-semibold text-bone">{me.firstName} {me.lastName}</p>
          </div>
        </div>
        <SmartLink href="/app/notifications" className="relative grid size-10 place-items-center rounded-full bg-ink-700 ring-1 ring-line" aria-label="Notifications">
          <Bell className="size-5 text-steel-200" />
          <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-blue-500" />
        </SmartLink>
      </header>

      {/* Membership card */}
      <div className="relative overflow-hidden rounded-card border border-blue-500/30 bg-[linear-gradient(135deg,#1f52e0_0%,#0b1638_60%,#111215_100%)] p-5">
        <div className="led-line absolute inset-x-6 top-0" />
        <div className="flex items-start justify-between">
          <Logo size="md" withTagline />
          <Badge tone="success" dot className="bg-success/20 capitalize">{me.status}</Badge>
        </div>
        <div className="mt-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">{plan?.name} membership</p>
            <p className="mt-1 font-display text-4xl font-bold uppercase leading-none text-white">{daysLeft} days left</p>
            <p className="mt-1 text-sm text-white/75">Renews {formatDate(me.membershipEndsAt, { day: "numeric", month: "long" })}</p>
          </div>
          <SmartLink href="/app/check-in" className="grid size-14 place-items-center rounded-2xl bg-white text-ink-900 shadow-lg" aria-label="Show check-in QR">
            <QrCode className="size-8" />
          </SmartLink>
        </div>
      </div>

      {/* Quick actions */}
      <section className="grid grid-cols-3 gap-3">
        {quickActions.map(({ href, label, icon: Icon }) => (
          <SmartLink key={href} href={href} className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-ink-700 px-2 py-4 text-center transition-colors hover:border-blue-500/40 hover:bg-ink-600">
            <span className="grid size-10 place-items-center rounded-xl bg-blue-500/15 text-blue-400">
              <Icon className="size-5" />
            </span>
            <span className="text-xs font-medium leading-tight text-steel-200">{label}</span>
          </SmartLink>
        ))}
      </section>

      {/* Weekly attendance */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">This week</h2>
          <span className="flex items-center gap-1.5 text-xs font-medium text-steel-200">
            <Flame className="size-4 text-amber-400" /> {me.stats.streakDays}-day streak
          </span>
        </div>
        <Card className="p-4">
          <div className="flex justify-between">
            {week.map((d) => (
              <div key={d.date.toISOString()} className="flex flex-col items-center gap-2">
                <span className={cn("text-[0.7rem] font-medium", d.isToday ? "text-blue-400" : "text-steel-300")}>{d.label}</span>
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full text-xs font-semibold",
                    d.visited ? "bg-blue-500 text-white" : d.isFuture ? "border border-dashed border-line-strong text-steel-400" : "bg-ink-600 text-steel-300",
                    d.isToday && !d.visited && "ring-2 ring-blue-500/60",
                  )}
                >
                  {d.visited ? <Check className="size-4" /> : d.date.getDate()}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-sm text-steel-200">
            <span className="font-semibold text-bone">{visitsThisWeek} visits</span> this week · {me.stats.totalVisits} in total
          </p>
        </Card>
      </section>

      {/* Upcoming classes with images */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">Upcoming classes</h2>
          <SmartLink href="/app/book" className="text-xs font-medium text-blue-400">See all</SmartLink>
        </div>
        <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
          {upcoming.map((session) => {
            const cls = classById(session.classId);
            const booking = isBookedBy(state, session.id);
            const left = spotsLeft(state, session);
            return (
              <div key={session.id} className="w-60 shrink-0 snap-start overflow-hidden rounded-card border border-line bg-ink-700">
                <DemoPhoto src={cls?.image} alt={cls?.name} labelPosition="top-right" sizes="240px" className="h-32 rounded-none border-0">
                  <div className="flex h-full items-end p-3">
                    <span className="rounded-md bg-ink-950/75 px-2 py-1 text-[0.7rem] font-semibold text-white backdrop-blur">
                      {formatWeekday(session.startsAt)} {new Date(session.startsAt).getDate()} · {formatTime(session.startsAt)}
                    </span>
                  </div>
                </DemoPhoto>
                <div className="space-y-3 p-3.5">
                  <div>
                    <p className="font-semibold text-bone">{cls?.name}</p>
                    <p className="text-xs text-steel-300">{trainerById(session.trainerId)?.name} · {session.room}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={cn("text-xs font-medium", left <= 3 ? "text-amber-400" : "text-steel-300")}>
                      {left === 0 ? "Full" : `${left} spots left`}
                    </span>
                    {booking ? (
                      <button
                        onClick={() => { cancelBooking(booking.id); toast(`Cancelled ${cls?.name}.`, "info"); }}
                        className="flex items-center gap-1 rounded-full bg-success/15 px-3 py-1.5 text-xs font-semibold text-success"
                        title="Tap to cancel"
                      >
                        <Check className="size-3.5" /> Booked
                      </button>
                    ) : (
                      <button
                        disabled={left === 0}
                        onClick={() => { bookSession(session.id); toast(`Booked ${cls?.name} on ${formatWeekday(session.startsAt)} at ${formatTime(session.startsAt)}.`); }}
                        className="rounded-full bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-40"
                      >
                        Book
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Member offers */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">Member offers</h2>
          <SmartLink href="/app/offers" className="text-xs font-medium text-blue-400">All offers</SmartLink>
        </div>
        <div className="space-y-3">
          {offers.map((o) => (
            <Card key={o.id} className="flex gap-4 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-400">
                <Tag className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-bone">{o.title}</p>
                <p className="mt-0.5 text-sm leading-snug text-steel-300">{o.description}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-steel-300">
                  {o.code && <span className="rounded-md border border-dashed border-line-strong px-2 py-0.5 font-mono font-semibold text-bone">{o.code}</span>}
                  <span>Until {formatDate(o.validUntil)}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <p className="text-center text-[0.7rem] leading-relaxed text-steel-400">
        Demo preview · sample member data · photos are illustrative
      </p>
    </div>
  );
}
