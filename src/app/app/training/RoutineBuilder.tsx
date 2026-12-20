"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowDown, ArrowUp, Minus, Plus, X } from "lucide-react";
import { exerciseById } from "@/data/exercises";
import { toast } from "@/components/shared/Toaster";
import { saveRoutine } from "@/lib/store/training-actions";
import { cn } from "@/lib/utils";
import type { Routine, RoutineExercise } from "@/types";
import { ExerciseList, PageHeader, SectionLabel, Sheet, inputLight } from "./ui";

const RESTS = [0, 30, 45, 60, 90, 120, 180];

/** Create or edit one of the member's own routines. */
export function RoutineBuilder({ routine }: { routine?: Routine }) {
  const router = useRouter();
  const [name, setName] = useState(routine?.name ?? "");
  const [focus, setFocus] = useState(routine?.focus ?? "");
  const [items, setItems] = useState<RoutineExercise[]>(routine?.exercises ?? []);
  const [picker, setPicker] = useState(false);

  const patch = (i: number, p: Partial<RoutineExercise>) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const next = [...xs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  function save() {
    if (!name.trim()) return toast("Give your routine a name.", "info");
    if (!items.length) return toast("Add at least one exercise.", "info");
    const id = saveRoutine({ id: routine?.id, name: name.trim(), focus: focus.trim() || undefined, exercises: items });
    toast(routine ? "Routine updated." : "Routine created.");
    router.push(`/app/training/routines/${id}`);
  }

  return (
    <div className="pb-12">
      <PageHeader
        title={routine ? "Edit routine" : "New routine"}
        back={routine ? `/app/training/routines/${routine.id}` : "/app/training"}
        right={<button onClick={save} className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700">Save</button>}
      />

      <div className="mt-5 space-y-3 px-5">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Routine name, e.g. Push day" aria-label="Routine name" className={inputLight} />
        <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Focus (optional), e.g. Strength" aria-label="Focus" className={inputLight} />
      </div>

      <SectionLabel action={<span className="text-xs text-slate">{items.length} exercises</span>}>Exercises</SectionLabel>
      <div className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
        {items.map((it, i) => {
          const ex = exerciseById(it.exerciseId);
          return (
            <div key={`${it.exerciseId}-${i}`} className="px-4 py-3">
              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate font-medium text-graphite">{ex?.name}</p>
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="grid size-8 place-items-center rounded-full text-slate hover:bg-black/5 disabled:opacity-30"><ArrowUp className="size-4" /></button>
                <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" className="grid size-8 place-items-center rounded-full text-slate hover:bg-black/5 disabled:opacity-30"><ArrowDown className="size-4" /></button>
                <button onClick={() => setItems((xs) => xs.filter((_, j) => j !== i))} aria-label={`Remove ${ex?.name}`} className="grid size-8 place-items-center rounded-full text-slate hover:bg-black/5 hover:text-danger"><X className="size-4" /></button>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate">
                <div>
                  <span>Sets</span>
                  <div className="mt-1 flex items-center justify-between rounded-lg border border-hairline">
                    <button onClick={() => patch(i, { sets: Math.max(1, it.sets - 1) })} aria-label="Fewer sets" className="grid size-8 place-items-center text-graphite"><Minus className="size-3.5" /></button>
                    <span className="text-sm font-semibold tabular-nums text-graphite">{it.sets}</span>
                    <button onClick={() => patch(i, { sets: Math.min(10, it.sets + 1) })} aria-label="More sets" className="grid size-8 place-items-center text-graphite"><Plus className="size-3.5" /></button>
                  </div>
                </div>
                <label>
                  <span>{ex?.kind === "time" ? "Seconds" : "Reps"}</span>
                  <input value={it.reps} onChange={(e) => patch(i, { reps: e.target.value })} className={cn(inputLight, "mt-1 h-[34px] px-2 py-0 text-center text-sm")} />
                </label>
                <label>
                  <span>Rest</span>
                  <select value={it.restSec} onChange={(e) => patch(i, { restSec: Number(e.target.value) })} className={cn(inputLight, "mt-1 h-[34px] px-2 py-0 text-sm")}>
                    {RESTS.map((r) => <option key={r} value={r}>{r === 0 ? "None" : r < 60 ? `${r}s` : `${r / 60} min`}</option>)}
                  </select>
                </label>
              </div>
            </div>
          );
        })}
        <button onClick={() => setPicker(true)} className="flex w-full items-center justify-center gap-1.5 py-3.5 text-sm font-semibold text-blue-600 hover:bg-paper/70">
          <Plus className="size-4" /> Add exercise
        </button>
      </div>

      <Sheet open={picker} onClose={() => setPicker(false)} title="Exercise library">
        <ExerciseList
          onPick={(id) => {
            const ex = exerciseById(id);
            setItems((xs) => [...xs, { exerciseId: id, sets: 3, reps: ex?.kind === "time" ? "45" : "10", restSec: ex?.kind === "weight" ? 90 : 45 }]);
            setPicker(false);
          }}
        />
      </Sheet>
    </div>
  );
}
