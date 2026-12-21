"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Clock, Flame, MapPin } from "lucide-react";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { toast } from "@/components/shared/Toaster";
import { classes } from "@/data/gym";
import { cancelBooking } from "@/lib/store/actions";
import { useBookClass } from "../BookClassDialog";
import { useDemoState } from "@/lib/store/demo-store";
import { classById, isBookedBy, memberBookings, spotsLeft, trainerById } from "@/lib/store/selectors";
import { cn, formatTime } from "@/lib/utils";
import type { ClassCategory, ClassSession, DemoState } from "@/types";
import { Avatar, Chip, DayStrip, Empty, Group, Loading, PageHeader, Pill, SectionLabel, Segmented, Sheet, btnPrimary, btnSecondary, btnSmall, fmtDay, nextDays } from "../ui";

const categories = ["All", ...Array.from(new Set(classes.map((c) => c.category)))] as ("All" | ClassCategory)[];

/** Classes: weekly schedule (book / cancel) and the member's own bookings. */
export function ClassesScreen() {
  const state = useDemoState();
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "bookings" ? "bookings" : "schedule";
  const [open, setOpen] = useState<string | null>(null);
  const book = useBookClass();

  if (!state) return <Loading />;
  const session = open ? state.sessions.find((s) => s.id === open) : undefined;

  return (
    <div className="pb-10">
      <PageHeader title="Classes" />
      <div className="mt-4">
        <Segmented
          value={tab}
          onChange={(v) => router.replace(v === "bookings" ? "/app/classes?tab=bookings" : "/app/classes", { scroll: false })}
          options={[{ value: "schedule", label: "Schedule" }, { value: "bookings", label: "My bookings" }]}
        />
      </div>
      {tab === "schedule" ? <Schedule state={state} onOpen={setOpen} onBook={book.ask} /> : <MyBookings state={state} onOpen={setOpen} />}
      <SessionSheet state={state} session={session} onClose={() => setOpen(null)} onBook={book.ask} />
      {book.dialog}
    </div>
  );
}

function Schedule({ state, onOpen, onBook }: { state: DemoState; onOpen: (id: string) => void; onBook: (id: string) => void }) {
  const days = useMemo(() => nextDays(7), []);
  const [chosenDay, setDay] = useState<number | null>(null);
  const [cat, setCat] = useState<(typeof categories)[number]>("All");
  const now = Date.now();
  // Open on the first day that still has classes (late in the evening that's tomorrow).
  const firstOpen = days.findIndex((d) => state.sessions.some((s) => new Date(s.startsAt).toDateString() === d.toDateString() && new Date(s.startsAt).getTime() > now));
  const day = chosenDay ?? Math.max(0, firstOpen);

  const onDay = (i: number) =>
    state.sessions
      .filter((s) => new Date(s.startsAt).toDateString() === days[i].toDateString() && new Date(s.startsAt).getTime() > now)
      .filter((s) => cat === "All" || classById(s.classId)?.category === cat)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const marks = days.map((_, i) => state.sessions.some((s) => isBookedBy(state, s.id) && new Date(s.startsAt).toDateString() === days[i].toDateString()));
  const list = onDay(day);

  return (
    <>
      <div className="mt-5">
        <DayStrip days={days} value={day} onChange={setDay} marks={marks} />
      </div>
      <div className="no-scrollbar mt-3 flex min-w-0 touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-5 pb-1">
        {categories.map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
        ))}
      </div>

      <SectionLabel>{fmtDay(days[day].toISOString())}</SectionLabel>
      {list.length === 0 ? (
        <Empty>{day === 0 ? "No more classes today. Try tomorrow." : "No classes match this filter."}</Empty>
      ) : (
        <Group>
          {list.map((s) => <SessionRow key={s.id} state={state} session={s} onOpen={onOpen} onBook={onBook} />)}
        </Group>
      )}
      <p className="mt-4 px-5 text-center text-[0.7rem] text-slate/80">Sample timetable · coaches and capacity are sample data</p>
    </>
  );
}

function SessionRow({ state, session, onOpen, onBook }: { state: DemoState; session: ClassSession; onOpen: (id: string) => void; onBook: (id: string) => void }) {
  const cls = classById(session.classId);
  const left = spotsLeft(state, session);
  const booking = isBookedBy(state, session.id);
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <button onClick={() => onOpen(session.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="w-[4.25rem] shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-graphite">{formatTime(session.startsAt)}</span>
        <span className="min-w-0">
          <span className="block truncate font-medium text-graphite">{cls?.name}</span>
          <span className="block truncate text-xs text-slate">{trainerById(session.trainerId)?.name} · {cls?.durationMin} min</span>
          <span className={cn("block text-xs", left <= 3 ? "font-medium text-amber-600" : "text-slate")}>{left === 0 ? "Full" : `${left} of ${session.capacity} spots left`}</span>
        </span>
      </button>
      {booking ? (
        <button onClick={() => onOpen(session.id)} className={cn(btnSmall, "border border-hairline bg-white text-graphite")}>
          <Check className="size-3.5 text-success" strokeWidth={2.4} /> Booked
        </button>
      ) : (
        <button
          disabled={left === 0}
          onClick={() => onBook(session.id)}
          className={cn(btnSmall, "bg-blue-600 text-white hover:bg-blue-700")}
        >
          Book
        </button>
      )}
    </div>
  );
}

function MyBookings({ state, onOpen }: { state: DemoState; onOpen: (id: string) => void }) {
  const now = Date.now();
  const all = memberBookings(state);
  const upcoming = all.filter((x) => x.booking.status === "booked" && new Date(x.session.startsAt).getTime() > now);
  const past = all.filter((x) => !(x.booking.status === "booked" && new Date(x.session.startsAt).getTime() > now)).reverse().slice(0, 15);

  const statusOf = (status: string, startsAt: string) =>
    status === "cancelled" ? <Pill tone="slate">Cancelled</Pill>
      : status === "no-show" ? <Pill tone="red">Missed</Pill>
      : status === "attended" || new Date(startsAt).getTime() < now ? <Pill tone="green">Attended</Pill>
      : <Pill tone="blue">Booked</Pill>;

  return (
    <>
      <SectionLabel>Upcoming</SectionLabel>
      {upcoming.length === 0 ? (
        <Empty>No upcoming classes. Book one from the schedule.</Empty>
      ) : (
        <Group>
          {upcoming.map(({ booking, session }) => (
            <button key={booking.id} onClick={() => onOpen(session.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-graphite">{classById(session.classId)?.name}</span>
                <span className="block truncate text-xs text-slate">{fmtDay(session.startsAt)} · {formatTime(session.startsAt)} · {session.room}</span>
              </span>
              {statusOf(booking.status, session.startsAt)}
            </button>
          ))}
        </Group>
      )}

      <SectionLabel>Past</SectionLabel>
      {past.length === 0 ? (
        <Empty>Your past classes will show here.</Empty>
      ) : (
        <Group>
          {past.map(({ booking, session }) => (
            <div key={booking.id} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-graphite">{classById(session.classId)?.name}</span>
                <span className="block truncate text-xs text-slate">{fmtDay(session.startsAt)} · {trainerById(session.trainerId)?.name}</span>
              </span>
              {statusOf(booking.status, session.startsAt)}
            </div>
          ))}
        </Group>
      )}
    </>
  );
}

function SessionSheet({ state, session, onClose, onBook }: { state: DemoState; session?: ClassSession; onClose: () => void; onBook: (id: string) => void }) {
  const cls = session && classById(session.classId);
  const coach = session && trainerById(session.trainerId);
  const booking = session && isBookedBy(state, session.id);
  const left = session ? spotsLeft(state, session) : 0;
  const started = session ? new Date(session.startsAt).getTime() < Date.now() : false;

  return (
    <Sheet open={!!session} onClose={onClose} title={cls?.name ?? "Class"}>
      {session && cls && (
        <div>
          <DemoPhoto src={cls.image} alt={cls.name} sizes="430px" labelPosition="top-right" className="aspect-[16/9] rounded-none border-0" />
          <div className="space-y-4 px-5 pt-4">
            <div>
              <p className="text-sm font-medium text-blue-600">{fmtDay(session.startsAt)} · {formatTime(session.startsAt)}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate">{cls.description}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="flex items-center gap-1.5 text-graphite"><Clock className="size-4 text-slate" />{cls.durationMin} min</span>
              <span className="flex items-center gap-1.5 text-graphite"><Flame className="size-4 text-slate" />{cls.intensity}</span>
              <span className="flex min-w-0 items-center gap-1.5 text-graphite"><MapPin className="size-4 shrink-0 text-slate" /><span className="truncate">{session.room}</span></span>
            </div>
            <div className="flex items-center gap-3 border-t border-hairline pt-4">
              {coach && <Avatar src={coach.photo} name={coach.name} />}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-graphite">{coach?.name}</p>
                <p className="truncate text-xs text-slate">{coach?.role}</p>
              </div>
              <p className={cn("text-sm", left <= 3 ? "font-medium text-amber-600" : "text-slate")}>{left === 0 ? "Full" : `${left} of ${session.capacity} spots left`}</p>
            </div>
            {!started && (booking ? (
              <button className={cn(btnSecondary, "w-full text-red-600")} onClick={() => { cancelBooking(booking.id); toast(`Cancelled ${cls.name}.`, "info"); onClose(); }}>
                Cancel booking
              </button>
            ) : (
              <button className={cn(btnPrimary, "w-full")} disabled={left === 0} onClick={() => { onClose(); onBook(session.id); }}>
                {left === 0 ? "Class is full" : "Book this class"}
              </button>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  );
}
