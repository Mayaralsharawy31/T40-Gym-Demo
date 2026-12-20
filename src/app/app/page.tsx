"use client";

import Link from "next/link";
import { Bell, CalendarClock, ChevronRight, Flame, QrCode } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Avatar, Badge, Card, Skeleton } from "@/components/ui";
import { DemoTag } from "@/components/shared/DemoTag";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { useDemoState } from "@/lib/store/demo-store";
import { classById, currentMember, memberBookings, planById, trainerById } from "@/lib/store/selectors";
import { formatDate, formatTime, formatWeekday, initials } from "@/lib/utils";

/**
 * Member app home: FOUNDATION PREVIEW.
 * Reads live from the shared store to prove the data layer works.
 */
export default function MemberHome() {
  const state = useDemoState();

  if (!state) {
    return (
      <div className="space-y-4 p-5">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-44" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const next = memberBookings(state).find((b) => b.booking.status === "booked" && new Date(b.session.startsAt) > new Date());
  const daysLeft = Math.ceil((new Date(me.membershipEndsAt).getTime() - Date.now()) / 86_400_000);

  return (
    <div className="space-y-5 p-5 pt-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar initials={initials(me.firstName, me.lastName)} accent="blue" />
          <div>
            <p className="text-xs text-steel-400">Welcome back</p>
            <p className="font-semibold">{me.firstName} {me.lastName}</p>
          </div>
        </div>
        <button className="relative grid size-10 place-items-center rounded-full bg-ink-700" aria-label="Notifications">
          <Bell className="size-5 text-steel-200" />
          <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-blue-500" />
        </button>
      </header>

      {/* Membership card */}
      <div className="relative overflow-hidden rounded-card border border-blue-500/30 bg-[linear-gradient(135deg,#173fb0_0%,#0b1638_55%,#0a0a0c_100%)] p-5">
        <div className="led-line absolute inset-x-6 top-0" />
        <div className="flex items-start justify-between">
          <Logo size="md" withTagline />
          <Badge tone="success" dot>{me.status}</Badge>
        </div>
        <div className="mt-8 flex items-end justify-between">
          <div>
            <p className="text-eyebrow flex items-center gap-2 text-blue-300">{plan?.name} membership {plan?.demo && <DemoTag />}</p>
            <p className="mt-1 font-display text-3xl font-bold uppercase">{daysLeft} days left</p>
            <p className="text-xs text-steel-300">Renews {formatDate(me.membershipEndsAt, { day: "numeric", month: "long" })}</p>
          </div>
          <Link href="/app/check-in" className="grid size-14 place-items-center rounded-2xl bg-bone text-ink-900">
            <QrCode className="size-8" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <Flame className="size-5 text-amber-400" />
          <p className="mt-3 font-display text-3xl font-bold">{me.stats.streakDays}</p>
          <p className="text-xs text-steel-400">day streak</p>
        </Card>
        <Card className="p-4">
          <CalendarClock className="size-5 text-blue-400" />
          <p className="mt-3 font-display text-3xl font-bold">{me.stats.totalVisits}</p>
          <p className="text-xs text-steel-400">total visits</p>
        </Card>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-display text-xl">Next class</h2>
          <Link href="/app/classes" className="text-xs text-blue-400">Book more</Link>
        </div>
        {next ? (
          <DemoPhoto
            src={classById(next.session.classId)?.image}
            alt={classById(next.session.classId)?.name}
            labelPosition="top-right"
            className="h-48"
          >
            <div className="flex h-full items-end gap-4 p-4">
              <div className="grid w-14 shrink-0 place-items-center rounded-xl bg-ink-950/70 py-2 text-center backdrop-blur">
                <span className="text-[0.65rem] uppercase text-steel-300">{formatWeekday(next.session.startsAt)}</span>
                <span className="font-display text-2xl font-bold">{new Date(next.session.startsAt).getDate()}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-2xl font-bold uppercase leading-none">{classById(next.session.classId)?.name}</p>
                <p className="mt-1 text-xs text-steel-200">{formatTime(next.session.startsAt)} · {trainerById(next.session.trainerId)?.name} · {next.session.room}</p>
              </div>
              <ChevronRight className="size-5 text-steel-200" />
            </div>
          </DemoPhoto>
        ) : (
          <Card className="p-4 text-sm text-steel-400">No upcoming bookings.</Card>
        )}
      </section>
    </div>
  );
}
