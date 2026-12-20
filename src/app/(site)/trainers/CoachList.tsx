"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button, Field, Input, Modal, Select, Textarea } from "@/components/ui";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { DemoTag } from "@/components/shared/DemoTag";
import { Confirmation, FieldError, isPhone, refFrom } from "@/components/site/forms";
import { classes, trainers } from "@/data/gym";
import { submitLead } from "@/lib/store/actions";
import { formatEGP } from "@/lib/utils";
import type { Trainer } from "@/types";

const GOALS = ["Build strength", "Lose fat", "Build muscle", "Mobility & posture", "Sports performance", "Return after injury"];
const TIMES = ["Morning (6 – 11 AM)", "Afternoon (12 – 5 PM)", "Evening (5 – 11 PM)"];

/** Coach profiles plus a personal training request that lands in the dashboard's Leads. */
export function CoachList() {
  const [coach, setCoach] = useState<Trainer | null>(null);

  return (
    <section className="led-divider bg-ink-900">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <p className="text-sm text-steel-400">Names, photos and profiles are sample data until T40 shares its team<DemoTag /></p>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {trainers.map((t) => {
            const teaches = classes.filter((c) => c.trainerIds.includes(t.id)).map((c) => c.name);
            return (
              <article key={t.id} className="grid gap-6 py-8 sm:grid-cols-[10rem_1fr] md:grid-cols-[12rem_1fr_auto] md:items-center md:gap-10">
                <DemoPhoto src={t.photo} alt={t.name} sizes="(max-width: 640px) 40vw, 12rem" className="aspect-[4/5] w-40 sm:w-full" imgClassName="grayscale-[35%]" />
                <div className="min-w-0">
                  <p className="text-eyebrow">{t.role}</p>
                  <h2 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight">{t.name}</h2>
                  <p className="mt-3 max-w-xl leading-relaxed text-steel-300">{t.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {t.specialties.map((s) => <span key={s} className="rounded-full border border-line px-3 py-1 text-xs text-steel-200">{s}</span>)}
                  </div>
                  <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-steel-400">
                    <span>{t.yearsExperience} years coaching</span>
                    <span className="flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" />{t.rating.toFixed(1)}</span>
                    {teaches.length > 0 && <span>Teaches {teaches.join(", ")}</span>}
                  </p>
                </div>
                <div className="sm:col-start-2 md:col-start-auto md:text-right">
                  <p className="text-sm text-steel-400">Personal training</p>
                  <p className="font-display text-2xl font-bold">{formatEGP(t.ptPricePerSession)}<span className="text-sm font-normal text-steel-400"> / session</span></p>
                  <Button className="mt-4" onClick={() => setCoach(t)}>Request a session</Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <PTRequest coach={coach} onClose={() => setCoach(null)} />
    </section>
  );
}

function PTRequest({ coach, onClose }: { coach: Trainer | null; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", phone: "", goal: GOALS[0], time: TIMES[2], member: "no", note: "" });
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function close() {
    onClose();
    setTimeout(() => { setDone(null); setTried(false); }, 200);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!coach || form.name.trim().length < 2 || !isPhone(form.phone)) return;
    const lead = submitLead({
      kind: "pt",
      name: form.name.trim(),
      phone: form.phone.trim(),
      interest: `Personal training with ${coach.name}`,
      note: [`Goal: ${form.goal}`, `Preferred time: ${form.time}`, form.member === "yes" ? "Existing member" : "Not a member yet", form.note.trim()].filter(Boolean).join(" · "),
    });
    setDone(lead.id);
  }

  return (
    <Modal open={Boolean(coach)} onClose={close} title={done ? "Request sent" : `Train with ${coach?.name ?? ""}`}>
      {coach && (done ? (
        <Confirmation title="We'll be in touch" reference={refFrom(done)} actions={<Button variant="outline" onClick={close}>Done</Button>}>
          {coach.name} or our front desk will call you within one working day to plan your first session.
        </Confirmation>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <Input value={form.name} onChange={set("name")} autoComplete="name" />
              <FieldError>{tried && form.name.trim().length < 2 ? "Please enter your name." : undefined}</FieldError>
            </Field>
            <Field label="Mobile number">
              <Input value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="01x xxxx xxxx" />
              <FieldError>{tried && !isPhone(form.phone) ? "Enter a valid mobile number." : undefined}</FieldError>
            </Field>
            <Field label="Main goal">
              <Select value={form.goal} onChange={set("goal")}>{GOALS.map((g) => <option key={g}>{g}</option>)}</Select>
            </Field>
            <Field label="Preferred time">
              <Select value={form.time} onChange={set("time")}>{TIMES.map((g) => <option key={g}>{g}</option>)}</Select>
            </Field>
          </div>
          <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-steel-300">Are you a T40 member?</legend>
            {[["no", "Not yet"], ["yes", "Yes"]].map(([v, l]) => (
              <label key={v} className="flex items-center gap-2 text-steel-200">
                <input type="radio" name="member" value={v} checked={form.member === v} onChange={set("member")} className="accent-blue-500" /> {l}
              </label>
            ))}
          </fieldset>
          <Field label="Anything we should know? (optional)">
            <Textarea value={form.note} onChange={set("note")} className="min-h-20" placeholder="Injuries, experience, schedule…" />
          </Field>
          <Button type="submit" className="w-full">Send request</Button>
        </form>
      ))}
    </Modal>
  );
}
