"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Minus, Plus, Timer, Trash2, X } from "lucide-react";
import { exerciseById } from "@/data/exercises";
import { toast } from "@/components/shared/Toaster";
import { useDemoState } from "@/lib/store/demo-store";
import { trainerById } from "@/lib/store/selectors";
import {
  addExerciseToWorkout, addSet, adjustRest, discardWorkout, finishWorkout, removeExerciseFromWorkout, removeSet, renameWorkout, skipRest, toggleSetDone, updateSet,
} from "@/lib/store/training-actions";
import { previousSets } from "@/lib/store/training-selectors";
import { completedSets, formatSet, formatVolume, volume } from "@/lib/training";
import { cn } from "@/lib/utils";
import { ExerciseList, Sheet, inputLight } from "../ui";

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec) % 60).padStart(2, "0")}`;

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

const num = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".")));

/** Full-screen workout logger: sets × reps × kg, previous values, rest timer. */
export default function WorkoutLogger() {
  const state = useDemoState();
  const router = useRouter();
  const now = useNow();
  const [picker, setPicker] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [share, setShare] = useState<boolean | null>(null);
  const [note, setNote] = useState("");

  const rest = state?.activeWorkout?.rest;
  const restLeft = rest ? Math.ceil((new Date(rest.endsAt).getTime() - now) / 1000) : 0;

  // Rest finished: clear it and give a gentle signal.
  useEffect(() => {
    if (rest && restLeft <= 0) {
      skipRest();
      toast("Rest is over. Next set!", "info");
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(200);
    }
  }, [rest, restLeft]);

  if (!state) return null;
  const aw = state.activeWorkout;

  if (!aw) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-3 px-8 pt-14 text-center">
        <p className="text-lg font-semibold text-graphite">No workout in progress</p>
        <p className="text-sm text-slate">Start one from a routine or an empty workout.</p>
        <Link href="/app/training" className="mt-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">Go to Training</Link>
      </div>
    );
  }

  const log = aw.log;
  const elapsed = Math.floor((now - new Date(log.startedAt).getTime()) / 1000);
  const me = state.members.find((m) => m.id === log.memberId);
  const coach = me?.trainerId ? trainerById(me.trainerId) : undefined;
  const shareOn = share ?? log.shared;
  const doneSets = completedSets(log);

  function save() {
    const saved = finishWorkout({ shared: Boolean(coach) && shareOn, note });
    if (!saved || saved.exercises.length === 0) {
      toast("Nothing logged, workout discarded.", "info");
      router.push("/app/training");
      return;
    }
    toast(saved.prs?.length ? `Workout saved · ${saved.prs.length} new personal record${saved.prs.length > 1 ? "s" : ""}!` : "Workout saved.");
    router.push(`/app/training/history/${saved.id}`);
  }

  return (
    <div className="min-h-dvh pb-40 md:min-h-[840px]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-hairline bg-paper/90 px-5 pb-3 pt-14 backdrop-blur-xl md:pt-8">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => { if (confirm("Discard this workout? Logged sets will be lost.")) { discardWorkout(); router.push("/app/training"); } }}
            className="text-sm font-medium text-slate hover:text-graphite"
          >
            Discard
          </button>
          <span className="flex items-center gap-1.5 text-sm font-medium tabular-nums text-graphite">
            <Timer className="size-4 text-slate" /> {mmss(elapsed)}
          </span>
          <button onClick={() => setFinishing(true)} className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700">
            Finish
          </button>
        </div>
        <input
          value={log.name}
          onChange={(e) => renameWorkout(e.target.value)}
          aria-label="Workout name"
          className="mt-3 w-full bg-transparent text-[1.6rem] font-semibold tracking-tight text-graphite outline-none"
        />
        <p className="text-xs text-slate">{doneSets} {doneSets === 1 ? "set" : "sets"} done · {formatVolume(volume(log))}</p>
      </header>

      {log.exercises.length === 0 && <p className="px-5 pt-10 text-center text-sm text-slate">Add your first exercise to start logging.</p>}

      {/* Exercises */}
      {log.exercises.map((le, exIdx) => {
        const ex = exerciseById(le.exerciseId);
        const prev = previousSets(state, log.memberId, le.exerciseId);
        const isTime = ex?.kind === "time";
        const isBw = ex?.kind === "bodyweight";
        return (
          <section key={`${le.exerciseId}-${exIdx}`} className="border-b border-hairline bg-white px-5 pb-3 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link href={`/app/training/exercises/${le.exerciseId}`} className="font-semibold text-blue-700">{ex?.name}</Link>
                <p className="text-xs text-slate">
                  {le.target ? `Target ${le.sets.length} × ${le.target}${isTime ? " s" : ""} · ` : ""}Rest {mmss(le.restSec)}
                </p>
              </div>
              <button onClick={() => removeExerciseFromWorkout(exIdx)} aria-label={`Remove ${ex?.name}`} className="grid size-8 place-items-center rounded-full text-slate/70 hover:bg-black/5 hover:text-danger">
                <Trash2 className="size-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-[2rem_1fr_4.5rem_4.5rem_2.75rem] items-center gap-x-2 text-[0.7rem] font-medium uppercase tracking-wide text-slate">
              <span>Set</span>
              <span>Previous</span>
              <span className="text-center">{isTime ? "" : isBw ? "+kg" : "kg"}</span>
              <span className="text-center">{isTime ? "sec" : "reps"}</span>
              <span />
            </div>
            {le.sets.map((set, setIdx) => {
              const p = prev?.[setIdx];
              const repsHint = p?.reps ?? (le.target ? parseInt(le.target, 10) : undefined);
              return (
                <div
                  key={setIdx}
                  className={cn("-mx-2 mt-1 grid grid-cols-[2rem_1fr_4.5rem_4.5rem_2.75rem] items-center gap-x-2 rounded-lg px-2 py-1", set.done && "bg-blue-50")}
                >
                  <button
                    onClick={() => le.sets.length > 1 && removeSet(exIdx, setIdx)}
                    title={le.sets.length > 1 ? "Remove set" : undefined}
                    className="text-left text-sm font-semibold tabular-nums text-graphite"
                  >
                    {setIdx + 1}
                  </button>
                  <span className="truncate text-sm tabular-nums text-slate">{p ? formatSet(ex, p) : "–"}</span>
                  {isTime ? (
                    <span />
                  ) : (
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min={0}
                      aria-label={`Set ${setIdx + 1} weight`}
                      placeholder={p?.weight != null ? String(p.weight) : isBw ? "0" : "kg"}
                      value={set.weight ?? ""}
                      onChange={(e) => updateSet(exIdx, setIdx, { weight: num(e.target.value) })}
                      className={cn(inputLight, "h-9 px-1 py-0 text-center tabular-nums")}
                    />
                  )}
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    aria-label={`Set ${setIdx + 1} ${isTime ? "seconds" : "reps"}`}
                    placeholder={repsHint != null ? String(repsHint) : "0"}
                    value={set.reps ?? ""}
                    onChange={(e) => updateSet(exIdx, setIdx, { reps: num(e.target.value) })}
                    className={cn(inputLight, "h-9 px-1 py-0 text-center tabular-nums")}
                  />
                  <button
                    onClick={() => toggleSetDone(exIdx, setIdx)}
                    aria-label={set.done ? `Set ${setIdx + 1} done, tap to undo` : `Complete set ${setIdx + 1}`}
                    aria-pressed={set.done}
                    className={cn(
                      "grid size-9 place-items-center justify-self-end rounded-lg border transition-colors",
                      set.done ? "border-blue-600 bg-blue-600 text-white" : "border-hairline bg-paper text-slate hover:border-blue-600 hover:text-blue-600",
                    )}
                  >
                    <Check className="size-4" strokeWidth={2.6} />
                  </button>
                </div>
              );
            })}
            <button onClick={() => addSet(exIdx)} className="mt-2 flex items-center gap-1 py-1.5 text-sm font-medium text-blue-600">
              <Plus className="size-4" /> Add set
            </button>
          </section>
        );
      })}

      <div className="px-5 pt-5">
        <button onClick={() => setPicker(true)} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate/40 py-3 text-sm font-semibold text-blue-600 hover:border-blue-600">
          <Plus className="size-4" /> Add exercise
        </button>
      </div>

      {/* Rest timer */}
      {rest && restLeft > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[430px] border-t border-hairline bg-white/95 px-5 pb-7 pt-3 backdrop-blur-xl md:bottom-10 md:max-w-[410px] md:rounded-b-[2.3rem] md:pb-5">
          <div className="h-1 overflow-hidden rounded-full bg-hairline">
            <div className="h-full bg-blue-600 transition-[width] duration-1000 ease-linear" style={{ width: `${(restLeft / Math.max(1, rest.seconds)) * 100}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <button onClick={() => adjustRest(-15)} aria-label="15 seconds less" className="grid size-10 place-items-center rounded-full border border-hairline text-graphite"><Minus className="size-4" /></button>
            <div className="text-center">
              <p className="text-xs text-slate">Rest · {exerciseById(rest.exerciseId)?.name}</p>
              <p className="text-3xl font-semibold tabular-nums text-graphite" aria-live="polite">{mmss(restLeft)}</p>
            </div>
            <button onClick={() => adjustRest(15)} aria-label="15 seconds more" className="grid size-10 place-items-center rounded-full border border-hairline text-graphite"><Plus className="size-4" /></button>
          </div>
          <button onClick={() => skipRest()} className="mt-2 w-full py-1.5 text-sm font-medium text-blue-600">Skip rest</button>
        </div>
      )}

      <Sheet open={picker} onClose={() => setPicker(false)} title="Exercise library">
        <ExerciseList onPick={(id) => { addExerciseToWorkout(id); setPicker(false); }} />
      </Sheet>

      <Sheet open={finishing} onClose={() => setFinishing(false)} title="Finish workout">
        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-3 border-b border-hairline pb-4">
            <div><p className="text-xs text-slate">Duration</p><p className="text-lg font-semibold tabular-nums">{Math.max(1, Math.round(elapsed / 60))} min</p></div>
            <div><p className="text-xs text-slate">Sets</p><p className="text-lg font-semibold tabular-nums">{doneSets}</p></div>
            <div><p className="text-xs text-slate">Volume</p><p className="text-lg font-semibold tabular-nums">{formatVolume(volume(log))}</p></div>
          </div>
          {coach && (
            <label className="flex items-center justify-between gap-4 border-b border-hairline py-4">
              <span>
                <span className="block font-medium text-graphite">Share with {coach.name}</span>
                <span className="text-sm text-slate">Your coach can review it and leave feedback.</span>
              </span>
              <input type="checkbox" checked={shareOn} onChange={(e) => setShare(e.target.checked)} className="peer sr-only" />
              <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-hairline transition-colors peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600/40 after:absolute after:left-0.5 after:top-0.5 after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
            </label>
          )}
          <label className="block pt-4">
            <span className="text-sm font-medium text-graphite">Note</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="How did it feel?" rows={2} className={cn(inputLight, "mt-1.5 resize-none")} />
          </label>
          {doneSets === 0 && <p className="mt-3 text-sm text-amber-700">No completed sets yet. Tick the sets you did to save them.</p>}
          <button onClick={save} disabled={doneSets === 0} className="mt-5 w-full rounded-full bg-blue-600 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-40">
            Save workout
          </button>
          <button onClick={() => setFinishing(false)} className="mt-2 flex w-full items-center justify-center gap-1 py-2 text-sm font-medium text-slate">
            <X className="size-4" /> Keep training
          </button>
        </div>
      </Sheet>
    </div>
  );
}
