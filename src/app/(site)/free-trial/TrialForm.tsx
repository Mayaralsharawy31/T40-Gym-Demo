"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Dumbbell, UserCheck, Users } from "lucide-react";
import { Button, Field, Input, Textarea } from "@/components/ui";
import { buttonClasses } from "@/components/ui/Button";
import { DemoTag } from "@/components/shared/DemoTag";
import { Confirmation, FieldError, isEmail, isPhone, refFrom } from "@/components/site/forms";
import { classes } from "@/data/gym";
import { bookTrial } from "@/lib/store/actions";
import { cn } from "@/lib/utils";

const ACTIVITIES = [
  { id: "open", label: "Open gym", hint: "Tour + guided session on the floor", icon: Dumbbell },
  { id: "class", label: "Group class", hint: "Join one of our coached classes", icon: Users },
  { id: "pt", label: "Personal training", hint: "One-to-one taster with a coach", icon: UserCheck },
] as const;
const SLOTS = ["8:00 AM", "10:00 AM", "12:00 PM", "4:00 PM", "6:00 PM", "8:00 PM"];

/** Free trial booking: activity → day & time → contact details → confirmation. Creates a trial lead. */
export function TrialForm() {
  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => new Date(start.getTime() + (i + 1) * 86_400_000));
  }, []);
  const [activity, setActivity] = useState<(typeof ACTIVITIES)[number]["id"]>("open");
  const [classId, setClassId] = useState(classes[0].id);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState(SLOTS[4]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", note: "" });
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<{ id: string; when: string; what: string } | null>(null);

  // Fridays open at noon (sample hours), so morning slots are hidden.
  const friday = days[day].getDay() === 5;
  const slots = friday ? SLOTS.slice(2) : SLOTS;
  const chosenSlot = slots.includes(slot) ? slot : slots[0];

  const errors = {
    name: form.name.trim().length < 2 ? "Please enter your name." : "",
    phone: !isPhone(form.phone) ? "Please enter a valid Egyptian mobile number." : "",
    email: !isEmail(form.email.trim()) ? "That email doesn't look right." : "",
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (errors.name || errors.phone || errors.email) return;
    const [time, ampm] = chosenSlot.split(" ");
    const [h, m] = time.split(":").map(Number);
    const when = new Date(days[day]);
    when.setHours((h % 12) + (ampm === "PM" ? 12 : 0), m);
    const what = activity === "class" ? `${classes.find((c) => c.id === classId)?.name} class` : ACTIVITIES.find((a) => a.id === activity)!.label;
    const lead = bookTrial({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || undefined, interest: what, preferredDate: when.toISOString(), note: form.note.trim() || undefined });
    setDone({ id: lead.id, what, when: `${when.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${chosenSlot}` });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (done) {
    return (
      <section className="led-divider bg-ink-900">
        <div className="mx-auto max-w-2xl px-5 py-14 md:py-18">
          <Confirmation
            title="Your trial is booked"
            reference={refFrom(done.id)}
            actions={<>
              <Link href="/classes" className={buttonClasses({ variant: "outline" })}>See the timetable</Link>
              <Link href="/membership" className={buttonClasses({})}>View memberships</Link>
            </>}
          >
            <span className="text-bone">{done.what}</span> on {done.when}. We&apos;ll call you to confirm. Bring comfortable clothes, a towel and water. Show your reference at reception.
          </Confirmation>
        </div>
      </section>
    );
  }

  return (
    <section className="led-divider bg-ink-900">
      <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-12 px-5 py-12 md:px-8 md:py-16">
        {/* 1. Activity */}
        <fieldset>
          <legend className="text-eyebrow mb-5">1 · What would you like to try?</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {ACTIVITIES.map((a) => (
              <button
                type="button"
                key={a.id}
                onClick={() => setActivity(a.id)}
                aria-pressed={activity === a.id}
                className={cn("rounded-xl border p-4 text-left transition-colors", activity === a.id ? "border-blue-500 bg-blue-500/10" : "border-line hover:border-line-strong")}
              >
                <a.icon className={cn("size-5", activity === a.id ? "text-blue-400" : "text-steel-300")} />
                <p className="mt-3 font-semibold">{a.label}</p>
                <p className="mt-1 text-sm text-steel-400">{a.hint}</p>
              </button>
            ))}
          </div>
          {activity === "class" && (
            <div className="mt-4 flex flex-wrap gap-2 animate-fade-up">
              {classes.map((c) => (
                <button type="button" key={c.id} onClick={() => setClassId(c.id)} aria-pressed={classId === c.id}
                  className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", classId === c.id ? "border-bone bg-bone text-ink-900" : "border-line text-steel-300 hover:text-bone")}>
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </fieldset>

        {/* 2. Date & time */}
        <fieldset className="min-w-0 w-full">
          <legend className="text-eyebrow mb-5">2 · Preferred day and time</legend>
          <div className="no-scrollbar flex w-full min-w-0 gap-2 overflow-x-auto pb-2">
            {days.map((d, i) => (
              <button type="button" key={i} onClick={() => setDay(i)} aria-pressed={day === i}
                className={cn("flex shrink-0 min-w-[4.25rem] flex-col items-center rounded-xl border px-3 py-2.5 transition-colors", day === i ? "border-blue-500 bg-blue-500/15" : "border-line text-steel-300 hover:border-line-strong")}>
                <span className="text-[0.7rem] font-semibold uppercase tracking-wider">{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                <span className="font-display text-2xl font-bold">{d.getDate()}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {slots.map((t) => (
              <button type="button" key={t} onClick={() => setSlot(t)} aria-pressed={chosenSlot === t}
                className={cn("rounded-lg border py-2.5 text-sm transition-colors", chosenSlot === t ? "border-blue-500 bg-blue-500/15 text-bone" : "border-line text-steel-300 hover:text-bone")}>
                {t}
              </button>
            ))}
          </div>
          {friday && <p className="mt-3 text-xs text-steel-400">Fridays open at 12:00 PM<DemoTag /></p>}
        </fieldset>

        {/* 3. Details */}
        <fieldset className="space-y-4">
          <legend className="text-eyebrow mb-5">3 · Your details</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
              <FieldError>{tried && errors.name}</FieldError>
            </Field>
            <Field label="Mobile number">
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="01x xxxx xxxx" />
              <FieldError>{tried && errors.phone}</FieldError>
            </Field>
          </div>
          <Field label="Email (optional)">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
            <FieldError>{tried && errors.email}</FieldError>
          </Field>
          <Field label="Anything we should know? (optional)">
            <Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="min-h-20" placeholder="Goals, injuries, experience…" />
          </Field>
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-steel-400">Free, no commitment. One trial per person.</p>
          <Button type="submit" size="lg">Book my free trial</Button>
        </div>
      </form>
    </section>
  );
}
