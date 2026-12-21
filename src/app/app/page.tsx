"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Bell, CalendarPlus, Check, ChevronRight, Flame, Play, QrCode, RefreshCw, UserCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { SmartLink } from "@/components/shared/SmartLink";
import { toast } from "@/components/shared/Toaster";
import { bookSession, cancelBooking } from "@/lib/store/actions";
import { startWorkout } from "@/lib/store/training-actions";
import { nextPlanRoutine } from "@/lib/store/training-selectors";
import { useDemoState } from "@/lib/store/demo-store";
import { unreadCount } from "@/lib/store/notifications";
import {
  classById, currentMember, isBookedBy, memberOffers, planById, spotsLeft, trainerById, upcomingSessions, weeklyAttendance,
} from "@/lib/store/selectors";
import { cn, formatDate, formatTime, formatWeekday, initials } from "@/lib/utils";

const shortcuts = [
  { href: "/app/classes", label: "Book class", icon: CalendarPlus },
  { href: "/app/personal-training", label: "Book PT", icon: UserCheck },
  { href: "/app/membership", label: "Renew", icon: RefreshCw },
];

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Section title: plain sans-serif, with an optional link on the right. */
function SectionTitle({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between px-5">
      <h2 className="text-[1.05rem] font-semibold tracking-tight text-graphite">{title}</h2>
      {href && (
        <SmartLink href={href} className="text-sm font-medium text-blue-600">
          {link}
        </SmartLink>
      )}
    </div>
  );
}

/** Member app home (light theme). Reads and writes the shared store. */
export default function MemberHome() {
  const state = useDemoState();
  const router = useRouter();
  const upcoming = useMemo(() => (state ? upcomingSessions(state).slice(0, 6) : []), [state]);

  if (!state) {
    return (
      <div className="space-y-4 p-5 pt-14 md:pt-8">
        <div className="h-8 w-40 animate-pulse rounded-md bg-hairline" />
        <div className="h-44 animate-pulse rounded-2xl bg-hairline" />
        <div className="h-16 animate-pulse rounded-xl bg-hairline" />
      </div>
    );
  }

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const daysLeft = Math.ceil((new Date(me.membershipEndsAt).getTime() - Date.now()) / 86_400_000);
  const week = weeklyAttendance(state);
  const visitsThisWeek = week.filter((d) => d.visited).length;
  const offers = memberOffers(state).filter((o) => o.audience === "members");
  const active = state.activeWorkout;
  const next = nextPlanRoutine(state);
  const coach = next?.trainerId ? trainerById(next.trainerId) : undefined;

  return (
    <div className="pb-10 pt-14 md:pt-9">
      {/* Header */}
      <header className="flex items-center justify-between px-5">
        <div>
          <p className="text-sm text-slate">{greeting()},</p>
          <h1 className="text-2xl font-semibold tracking-tight text-graphite">{me.firstName}</h1>
        </div>
        <div className="flex items-center gap-1">
          <SmartLink href="/app/notifications" aria-label="Notifications" className="relative grid size-11 place-items-center rounded-full text-graphite hover:bg-black/5">
            <Bell className="size-[22px]" strokeWidth={1.7} />
            {unreadCount(state) > 0 && <span className="absolute right-3 top-3 size-2 rounded-full bg-blue-500 ring-2 ring-paper" />}
          </SmartLink>
          <SmartLink href="/app/profile" aria-label="Profile" className="grid size-9 place-items-center rounded-full bg-graphite text-xs font-semibold text-white">
            {initials(me.firstName, me.lastName)}
          </SmartLink>
        </div>
      </header>

      {/* Digital membership card: stays dark, like the T40 brand */}
      <div className="px-5 pt-5">
        <div className="relative overflow-hidden rounded-2xl bg-ink-900 p-5 text-white shadow-[0_18px_40px_-18px_rgb(10_10_12/0.55)]">
          <div className="led-line absolute inset-x-8 top-0 opacity-80" />
          <div className="flex items-start justify-between">
            <Logo size="sm" withTagline />
            <span className="flex items-center gap-1.5 text-xs font-medium capitalize text-white/80">
              <span className="size-1.5 rounded-full bg-success" /> {me.status}
            </span>
          </div>
          <div className="mt-9 flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-blue-300">{plan?.name}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight">{daysLeft} days left</p>
              <p className="mt-0.5 text-sm text-white/60">Renews {formatDate(me.membershipEndsAt, { day: "numeric", month: "long" })}</p>
            </div>
            <SmartLink href="/app/check-in" aria-label="Show check-in QR" className="flex flex-col items-center gap-1 text-[0.65rem] font-medium text-white/70">
              <span className="grid size-12 place-items-center rounded-xl bg-white text-ink-900">
                <QrCode className="size-7" strokeWidth={1.6} />
              </span>
              Check in
            </SmartLink>
          </div>
        </div>
      </div>

      {/* Compact shortcuts */}
      <nav aria-label="Shortcuts" className="mt-4 grid grid-cols-3 gap-2 px-5">
        {shortcuts.map(({ href, label, icon: Icon }) => (
          <SmartLink
            key={href}
            href={href}
            className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-hairline bg-white px-2 text-[0.8rem] font-medium text-graphite transition-colors hover:border-blue-500/40"
          >
            <Icon className="size-4 text-blue-600" strokeWidth={1.9} />
            {label}
          </SmartLink>
        ))}
      </nav>

      {/* Start workout: one compact row */}
      <div className="px-5 pt-3">
        <button
          onClick={() => { if (!active) startWorkout(next?.id); router.push("/app/training/workout"); }}
          className="flex w-full items-center gap-3 rounded-xl border border-hairline bg-white px-3.5 py-3 text-left transition-colors hover:border-blue-500/40"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-600 text-white">
            <Play className="size-4 translate-x-px fill-current" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-graphite">{active ? "Resume workout" : "Start workout"}</span>
            <span className="block truncate text-xs text-slate">
              {active ? active.log.name : next ? `Next: ${next.name}${coach ? ` · from ${coach.name}` : ""}` : "Empty workout"}
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-slate/50" />
        </button>
      </div>

      {/* This week: calendar strip, sitting directly on the page */}
      <section className="mt-8">
        <SectionTitle title="This week" />
        <div className="px-5">
          <div className="grid grid-cols-7 text-center">
            {week.map((d) => (
              <div key={d.date.toISOString()} className="flex flex-col items-center gap-1.5">
                <span className={cn("text-[0.7rem] font-medium uppercase", d.isToday ? "text-blue-600" : "text-slate")}>{d.label}</span>
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full text-sm font-medium tabular-nums",
                    d.visited ? "bg-blue-600 text-white" : d.isFuture ? "text-slate/60" : "text-graphite",
                    d.isToday && !d.visited && "text-blue-600 ring-1 ring-inset ring-blue-600",
                  )}
                >
                  {d.visited ? <Check className="size-4" strokeWidth={2.4} /> : d.date.getDate()}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-sm">
            <span className="text-slate">
              <span className="font-semibold text-graphite">{visitsThisWeek} visits</span> this week · {me.stats.totalVisits} total
            </span>
            <span className="flex items-center gap-1 font-medium text-graphite">
              <Flame className="size-4 text-amber-500" /> {me.stats.streakDays}-day streak
            </span>
          </div>
        </div>
      </section>

      {/* Upcoming classes: photographic previews */}
      <section className="mt-9">
        <SectionTitle title="Upcoming classes" href="/app/classes" link="See all" />
        <div className="no-scrollbar flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
          {upcoming.map((session) => {
            const cls = classById(session.classId);
            const booking = isBookedBy(state, session.id);
            const left = spotsLeft(state, session);
            return (
              <article key={session.id} className="w-56 shrink-0 snap-start">
                <DemoPhoto src={cls?.image} alt={cls?.name} labelPosition="top-right" sizes="224px" className="aspect-[4/5] rounded-xl border-0">
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="relative flex h-full flex-col justify-end p-3.5 text-white">
                    <p className="text-xs font-medium text-white/80">
                      {formatWeekday(session.startsAt)} {new Date(session.startsAt).getDate()} · {formatTime(session.startsAt)}
                    </p>
                    <p className="text-lg font-semibold leading-tight">{cls?.name}</p>
                  </div>
                </DemoPhoto>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-graphite">{trainerById(session.trainerId)?.name}</p>
                    <p className={cn("text-xs", left <= 3 ? "text-amber-600" : "text-slate")}>{left === 0 ? "Full" : `${left} spots left`}</p>
                  </div>
                  {booking ? (
                    <button
                      onClick={() => { cancelBooking(booking.id); toast(`Cancelled ${cls?.name}.`, "info"); }}
                      title="Tap to cancel"
                      className="flex min-h-9 items-center gap-1 rounded-full border border-hairline bg-white px-3 text-xs font-semibold text-graphite"
                    >
                      <Check className="size-3.5 text-success" strokeWidth={2.4} /> Booked
                    </button>
                  ) : (
                    <button
                      disabled={left === 0}
                      onClick={() => { bookSession(session.id); toast(`Booked ${cls?.name} on ${formatWeekday(session.startsAt)} at ${formatTime(session.startsAt)}.`); }}
                      className="min-h-9 rounded-full bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-40"
                    >
                      Book
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Member offers: one grouped list with hairline separators */}
      <section className="mt-9">
        <SectionTitle title="Member offers" href="/app/offers" link="All offers" />
        <ul className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
          {offers.map((o) => (
            <li key={o.id}>
              <SmartLink href="/app/offers" className="flex items-center gap-3 px-4 py-3.5 hover:bg-paper/60">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-graphite">{o.title}</p>
                  <p className="mt-0.5 text-sm leading-snug text-slate">{o.description}</p>
                  <p className="mt-1.5 flex items-center gap-2 text-xs text-slate">
                    {o.code && <span className="rounded border border-hairline bg-paper px-1.5 py-0.5 font-mono font-semibold text-graphite">{o.code}</span>}
                    Until {formatDate(o.validUntil)}
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-slate/60" />
              </SmartLink>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-8 px-5 text-center text-[0.7rem] leading-relaxed text-slate/80">
        Demo preview · sample member data · photos are illustrative
      </p>
    </div>
  );
}
