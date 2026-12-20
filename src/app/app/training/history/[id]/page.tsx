"use client";

import { useParams } from "next/navigation";
import { Trophy } from "lucide-react";
import { exerciseById } from "@/data/exercises";
import { useDemoState } from "@/lib/store/demo-store";
import { trainerById } from "@/lib/store/selectors";
import { setLogShared } from "@/lib/store/training-actions";
import { completedSets, durationMin, formatSet, formatVolume, volume } from "@/lib/training";
import { cn } from "@/lib/utils";
import { PageHeader, Stat, fmtDay } from "../../ui";

/** One finished workout: summary, coach feedback, sets and records. */
export default function WorkoutDetail() {
  const { id } = useParams<{ id: string }>();
  const state = useDemoState();
  if (!state) return null;
  const log = state.workoutLogs.find((l) => l.id === id);
  if (!log) return <PageHeader title="Workout not found" back="/app/training/history" />;

  const me = state.members.find((m) => m.id === log.memberId);
  const coach = me?.trainerId ? trainerById(me.trainerId) : undefined;
  const reviewer = log.review ? trainerById(log.review.trainerId) : undefined;

  return (
    <div className="pb-10">
      <PageHeader
        title={log.name}
        back="/app/training/history"
        subtitle={`${fmtDay(log.startedAt)} · ${new Date(log.startedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`}
      />

      <div className="mt-5 grid grid-cols-4 gap-3 border-y border-hairline bg-white px-5 py-4">
        <Stat label="Duration" value={`${durationMin(log)}m`} />
        <Stat label="Sets" value={completedSets(log)} />
        <Stat label="Volume" value={formatVolume(volume(log))} />
        <Stat label="Records" value={log.prs?.length ?? 0} />
      </div>

      {log.review?.comment && (
        <div className="mx-5 mt-5 border-l-2 border-blue-600 pl-3">
          <p className="text-xs font-medium text-blue-700">{reviewer?.name} · {fmtDay(log.review.at)}</p>
          <p className="mt-1 text-[0.95rem] leading-snug text-graphite">{log.review.comment}</p>
        </div>
      )}
      {log.note && <p className="mx-5 mt-4 text-sm italic text-slate">“{log.note}”</p>}

      {log.exercises.map((le, i) => {
        const ex = exerciseById(le.exerciseId);
        const pr = log.prs?.includes(le.exerciseId);
        return (
          <section key={`${le.exerciseId}-${i}`} className="mt-6 px-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-graphite">{ex?.name}</h2>
              {pr && <span className="flex items-center gap-1 text-xs font-semibold text-amber-700"><Trophy className="size-3.5" /> Personal record</span>}
            </div>
            <ol className="mt-2 divide-y divide-hairline rounded-xl border border-hairline bg-white">
              {le.sets.map((s, j) => (
                <li key={j} className="flex items-center gap-4 px-4 py-2.5 text-sm">
                  <span className="w-4 font-semibold tabular-nums text-slate">{j + 1}</span>
                  <span className="tabular-nums text-graphite">{formatSet(ex, s)}</span>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      {coach && log.memberId === state.currentMemberId && (
        <label className="mx-5 mt-8 flex items-center justify-between gap-4 border-t border-hairline pt-4">
          <span>
            <span className="block font-medium text-graphite">Shared with {coach.name}</span>
            <span className="text-sm text-slate">{log.shared ? "Your coach can see this workout." : "Only you can see this workout."}</span>
          </span>
          <input type="checkbox" checked={log.shared} onChange={(e) => setLogShared(log.id, e.target.checked)} className="peer sr-only" />
          <span aria-hidden className={cn("relative h-7 w-12 shrink-0 rounded-full bg-hairline transition-colors peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600/40", "after:absolute after:left-0.5 after:top-0.5 after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5")} />
        </label>
      )}
    </div>
  );
}
