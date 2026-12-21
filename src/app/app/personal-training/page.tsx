"use client";

import { useMemo, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { trainers } from "@/data/gym";
import { bookPT, setPTStatus } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { currentMember, memberPTBookings, planById, trainerById } from "@/lib/store/selectors";
import { cn, formatEGP, formatTime } from "@/lib/utils";
import type { PTBooking, Trainer } from "@/types";
import { Avatar, Chip, DayStrip, Empty, Group, Loading, PageHeader, Pill, SectionLabel, Sheet, btnPrimary, fmtDay, inputLight, nextDays } from "../ui";

const SLOTS = ["07:00", "09:00", "11:00", "13:00", "16:00", "18:00", "19:00", "20:00"];
const FOCUS = ["Strength", "Fat loss", "Technique", "Mobility", "Conditioning"];

const statusPill = (b: PTBooking) =>
  b.status === "confirmed" ? <Pill tone="green">Confirmed</Pill>
    : b.status === "requested" ? <Pill tone="amber">Waiting</Pill>
    : b.status === "completed" ? <Pill tone="slate">Done</Pill>
    : <Pill tone="slate">Cancelled</Pill>;

/** Personal training: coach profiles, booking requests and the member's sessions. */
export default function PersonalTrainingPage() {
  const state = useDemoState();
  const [coachId, setCoachId] = useState<string | null>(null);
  if (!state) return <Loading />;

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const now = Date.now();
  const mine = memberPTBookings(state);
  const upcoming = mine.filter((b) => new Date(b.startsAt).getTime() > now && (b.status === "requested" || b.status === "confirmed"));
  const past = mine.filter((b) => !upcoming.includes(b)).reverse().slice(0, 8);
  const coach = coachId ? trainerById(coachId) : undefined;

  return (
    <div className="pb-10">
      <PageHeader title="Personal training" back="/app/profile" subtitle={plan?.ptSessionsIncluded ? `${plan.ptSessionsIncluded} sessions a month are included in ${plan.name}` : "Book one-to-one sessions with a coach"} />

      <SectionLabel>My sessions</SectionLabel>
      {upcoming.length === 0 ? (
        <Empty>No sessions booked. Pick a coach below.</Empty>
      ) : (
        <Group>
          {upcoming.map((b) => (
            <div key={b.id} className="flex items-center gap-3 px-4 py-3">
              <Avatar src={trainerById(b.trainerId)?.photo} name={trainerById(b.trainerId)?.name ?? ""} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-graphite">{fmtDay(b.startsAt)} · {formatTime(b.startsAt)}</p>
                <p className="truncate text-xs text-slate">{trainerById(b.trainerId)?.name} · {b.focus}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                {statusPill(b)}
                <button onClick={() => { setPTStatus(b.id, "cancelled"); toast("Session cancelled.", "info"); }} className="text-xs font-medium text-red-600">Cancel</button>
              </div>
            </div>
          ))}
        </Group>
      )}

      <SectionLabel>Coaches</SectionLabel>
      <Group>
        {trainers.map((t) => (
          <button key={t.id} onClick={() => setCoachId(t.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-paper/70">
            <Avatar src={t.photo} name={t.name} size={48} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-graphite">{t.name}</p>
              <p className="truncate text-xs text-slate">{t.specialties.slice(0, 3).join(" · ")}</p>
            </div>
            <span className="shrink-0 text-right text-xs text-slate">
              <span className="block font-semibold text-graphite">{formatEGP(t.ptPricePerSession)}</span>per session
            </span>
          </button>
        ))}
      </Group>

      {past.length > 0 && (
        <>
          <SectionLabel>Past sessions</SectionLabel>
          <Group>
            {past.map((b) => (
              <div key={b.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-graphite">{b.focus}</p>
                  <p className="truncate text-xs text-slate">{fmtDay(b.startsAt)} · {trainerById(b.trainerId)?.name}</p>
                </div>
                {statusPill(b)}
              </div>
            ))}
          </Group>
        </>
      )}
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Sample coaches and prices · photos are illustrative</p>

      <CoachSheet coach={coach} onClose={() => setCoachId(null)} />
    </div>
  );
}

function CoachSheet({ coach, onClose }: { coach?: Trainer; onClose: () => void }) {
  const days = useMemo(() => nextDays(8).slice(1), []);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [focus, setFocus] = useState(FOCUS[0]);
  const [note, setNote] = useState("");

  function book() {
    if (!coach || !slot) return;
    const [h, m] = slot.split(":").map(Number);
    const at = new Date(days[day]);
    at.setHours(h, m, 0, 0);
    bookPT({ trainerId: coach.id, startsAt: at.toISOString(), focus: note.trim() ? `${focus} · ${note.trim()}` : focus });
    toast(`Request sent to ${coach.name}. You'll be notified when it's confirmed.`);
    setSlot(null); setNote("");
    onClose();
  }

  return (
    <Sheet open={!!coach} onClose={onClose} title={coach?.name ?? "Coach"}>
      {coach && (
        <div className="pt-4">
          <div className="flex items-center gap-4 px-5">
            <Avatar src={coach.photo} name={coach.name} size={64} />
            <div className="min-w-0">
              <p className="text-sm text-slate">{coach.role}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-graphite">
                <Star className="size-3.5 fill-amber-400 text-amber-400" /> {coach.rating.toFixed(1)} · {coach.yearsExperience} years
              </p>
            </div>
          </div>
          <p className="mt-3 px-5 text-sm leading-relaxed text-slate">{coach.bio}</p>
          <div className="mt-3 flex flex-wrap gap-1.5 px-5">
            {coach.specialties.map((s) => <Pill key={s} tone="blue">{s}</Pill>)}
          </div>

          <p className="mb-2 mt-6 px-5 text-sm font-semibold text-graphite">Pick a day</p>
          <DayStrip days={days} value={day} onChange={(i) => { setDay(i); setSlot(null); }} />
          <p className="mb-2 mt-4 px-5 text-sm font-semibold text-graphite">Time</p>
          <div className="grid grid-cols-4 gap-2 px-5">
            {SLOTS.map((s) => {
              const [h] = s.split(":").map(Number);
              const label = `${h % 12 || 12}${h < 12 ? " AM" : " PM"}`;
              return (
                <button key={s} onClick={() => setSlot(s)} aria-pressed={slot === s}
                  className={cn("min-h-10 rounded-lg text-sm font-medium transition-colors", slot === s ? "bg-blue-600 text-white" : "bg-white text-graphite ring-1 ring-inset ring-hairline")}>
                  {label}
                </button>
              );
            })}
          </div>
          <p className="mb-2 mt-4 px-5 text-sm font-semibold text-graphite">Focus</p>
          <div className="no-scrollbar flex min-w-0 touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-5 pb-1">
            {FOCUS.map((f) => <Chip key={f} active={focus === f} onClick={() => setFocus(f)}>{f}</Chip>)}
          </div>
          <div className="mt-3 px-5">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything your coach should know? (optional)" className={inputLight} maxLength={80} />
          </div>
          <div className="mt-5 px-5">
            <button disabled={!slot} onClick={book} className={cn(btnPrimary, "w-full")}>
              {slot ? `Request ${fmtDay(days[day].toISOString())}` : "Choose a time"}
            </button>
            <p className="mt-2 text-center text-xs text-slate">{formatEGP(coach.ptPricePerSession)} per session · the coach confirms your request</p>
          </div>
        </div>
      )}
    </Sheet>
  );
}
