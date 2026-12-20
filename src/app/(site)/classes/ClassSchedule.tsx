"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, MapPin } from "lucide-react";
import { Button, Field, Input, Modal } from "@/components/ui";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { DemoTag } from "@/components/shared/DemoTag";
import { Confirmation, FieldError, isPhone, refFrom } from "@/components/site/forms";
import { classes } from "@/data/gym";
import { bookSession, bookTrial } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { classById, spotsLeft, trainerById } from "@/lib/store/selectors";
import { cn, formatTime } from "@/lib/utils";
import type { ClassCategory, ClassSession } from "@/types";

const CATEGORIES: ("All" | ClassCategory)[] = ["All", "HIIT", "Strength", "Pilates", "Cardio", "Boxing", "Mobility"];
const dayKey = (d: Date) => d.toDateString();

/** Weekly timetable from the shared store: spots left reflect real bookings from the app and the website. */
export function ClassSchedule() {
  const state = useDemoState();
  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => new Date(start.getTime() + i * 86_400_000));
  }, []);
  const [chosenDay, setDay] = useState<number | null>(null);
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [picked, setPicked] = useState<ClassSession | null>(null);

  const onDay = (i: number) =>
    state ? state.sessions.filter((s) => dayKey(new Date(s.startsAt)) === dayKey(days[i]) && new Date(s.startsAt) > new Date()) : [];
  // Open on the first day that still has classes (late in the evening, "today" is often over).
  const day = chosenDay ?? Math.max(0, days.findIndex((_, i) => onDay(i).length > 0));
  const list = state
    ? onDay(day)
        .filter((s) => cat === "All" || classById(s.classId)?.category === cat)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    : [];

  return (
    <>
      <section className="led-divider bg-ink-900">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-display text-4xl md:text-5xl">This week</h2>
            <p className="text-sm text-steel-400">Times, coaches and capacity are sample data<DemoTag /></p>
          </div>

          {/* Day picker */}
          <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
            {days.map((d, i) => (
              <button
                key={i}
                onClick={() => setDay(i)}
                aria-pressed={day === i}
                className={cn(
                  "flex min-w-[4.5rem] flex-col items-center rounded-xl border px-3 py-2.5 transition-colors",
                  day === i ? "border-blue-500 bg-blue-500/15 text-bone" : "border-line text-steel-300 hover:border-line-strong hover:text-bone",
                )}
              >
                <span className="text-[0.7rem] font-semibold uppercase tracking-wider">{i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                <span className="font-display text-2xl font-bold">{d.getDate()}</span>
              </button>
            ))}
          </div>

          {/* Category filter */}
          <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors", cat === c ? "border-bone bg-bone text-ink-900" : "border-line text-steel-300 hover:text-bone")}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Sessions */}
          <div className="mt-8 divide-y divide-line border-y border-line">
            {!state && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 animate-pulse bg-ink-800/40" />)}
            {state && list.length === 0 && (
              <p className="py-12 text-center text-steel-400">No {cat === "All" ? "" : `${cat} `}classes left on this day. Try another day.</p>
            )}
            {state && list.map((s) => {
              const cls = classById(s.classId)!;
              const coach = trainerById(s.trainerId);
              const left = spotsLeft(state, s);
              const pct = 1 - left / s.capacity;
              return (
                <div key={s.id} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3 py-5 md:grid-cols-[6rem_1fr_12rem_auto]">
                  <p className="font-display text-2xl font-bold tabular-nums md:text-3xl">{formatTime(s.startsAt).replace(/ (AM|PM)/, "")}<span className="ml-1 text-xs font-medium text-steel-400">{formatTime(s.startsAt).slice(-2)}</span></p>
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-bold uppercase tracking-tight">{cls.name}</p>
                    <p className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-steel-300">
                      <span>{coach?.name}</span>
                      <span className="flex items-center gap-1"><Clock className="size-3.5" />{cls.durationMin} min</span>
                      <span className="flex items-center gap-1"><Flame className="size-3.5" />{cls.intensity}</span>
                      <span className="hidden items-center gap-1 sm:flex"><MapPin className="size-3.5" />{s.room}</span>
                    </p>
                  </div>
                  <div className="col-start-2 md:col-start-auto">
                    <p className={cn("text-sm font-medium", left === 0 ? "text-danger" : left <= 3 ? "text-warning" : "text-steel-200")}>
                      {left === 0 ? "Full" : `${left} of ${s.capacity} spots left`}
                    </p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className={cn("h-full rounded-full", left === 0 ? "bg-danger" : left <= 3 ? "bg-warning" : "bg-blue-500")} style={{ width: `${Math.max(6, pct * 100)}%` }} />
                    </div>
                  </div>
                  <div className="col-start-2 md:col-start-auto">
                    <Button size="sm" variant={left === 0 ? "ghost" : "primary"} disabled={left === 0} onClick={() => setPicked(s)}>
                      {left === 0 ? "Full" : "Book"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Class catalogue */}
      <section className="led-divider bg-ink-800">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
          <h2 className="text-display text-4xl md:text-5xl">Our classes</h2>
          <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((c) => (
              <article key={c.id}>
                <DemoPhoto src={c.image} alt={c.name} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="aspect-[16/10]" />
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight">{c.name}</h3>
                  <span className="shrink-0 text-xs uppercase tracking-wider text-steel-400">{c.durationMin} min · {c.intensity}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-steel-300">{c.description}</p>
                <p className="mt-2 text-xs text-steel-400">With {c.trainerIds.map((id) => trainerById(id)?.name).join(" & ")}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <BookClass session={picked} onClose={() => setPicked(null)} />
    </>
  );
}

/** Book a class as a guest: reserves a spot and creates a free-trial lead for the front desk. */
function BookClass({ session, onClose }: { session: ClassSession | null; onClose: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const cls = session && classById(session.classId);

  function close() {
    onClose();
    setTimeout(() => { setDone(null); setTried(false); }, 200);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!session || !cls || name.trim().length < 2 || !isPhone(phone)) return;
    const lead = bookTrial({ name: name.trim(), phone: phone.trim(), interest: `${cls.name} class`, preferredDate: session.startsAt, note: `Booked from the website timetable (${session.room})` });
    bookSession(session.id, `guest:${lead.id}`);
    setDone(lead.id);
  }

  return (
    <Modal open={Boolean(session)} onClose={close} title={done ? "You're booked" : `Book ${cls?.name ?? ""}`}>
      {session && cls && (done ? (
        <Confirmation
          title="See you there"
          reference={refFrom(done)}
          actions={<Button variant="outline" onClick={close}>Done</Button>}
        >
          Your spot in <span className="text-bone">{cls.name}</span> on {new Date(session.startsAt).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at {formatTime(session.startsAt)} is reserved. Your first class is free. Our team will confirm by phone.
        </Confirmation>
      ) : (
        <form onSubmit={submit} className="space-y-5" noValidate>
          <p className="text-sm text-steel-300">
            {new Date(session.startsAt).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} · {formatTime(session.startsAt)} · {cls.durationMin} min with {trainerById(session.trainerId)?.name}
          </p>
          <div className="rounded-xl border border-line bg-ink-900/60 p-4">
            <p className="text-sm font-semibold">New to T40?</p>
            <p className="mt-1 text-sm text-steel-300">Your first class is free. Leave your details and we&apos;ll hold your spot.</p>
          </div>
          <Field label="Full name">
            <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Mariam Hassan" />
            <FieldError>{tried && name.trim().length < 2 ? "Please enter your name." : undefined}</FieldError>
          </Field>
          <Field label="Mobile number">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="01x xxxx xxxx" />
            <FieldError>{tried && !isPhone(phone) ? "Please enter a valid Egyptian mobile number." : undefined}</FieldError>
          </Field>
          <Button type="submit" className="w-full">Reserve my free spot</Button>
          <p className="text-center text-sm text-steel-400">
            Already a member? <Link href="/app" className="font-medium text-blue-400 hover:text-blue-300">Book in the member app <ArrowRight className="inline size-3.5" /></Link>
          </p>
        </form>
      ))}
    </Modal>
  );
}
