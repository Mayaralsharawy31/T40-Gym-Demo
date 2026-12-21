"use client";

import { Star } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { trainers } from "@/data/gym";
import { switchCoach } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { coachClients, currentCoach, currentCoachId } from "@/lib/store/coach";
import { cn, formatEGP } from "@/lib/utils";
import { Avatar, Group, Loading, PageHeader, Pill, SectionLabel } from "@/app/app/ui";

/** Coach profile, plus a demo switch to view the app as another coach. */
export default function CoachProfile() {
  const state = useDemoState();
  if (!state) return <Loading />;
  const coach = currentCoach(state)!;
  const id = currentCoachId(state);

  return (
    <div className="pb-10">
      <PageHeader title="Profile" />
      <div className="mx-5 mt-4 flex items-center gap-4">
        <Avatar src={coach.photo} name={coach.name} size={64} />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-graphite">{coach.name}</p>
          <p className="truncate text-sm text-slate">{coach.role}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-graphite"><Star className="size-3.5 fill-amber-400 text-amber-400" />{coach.rating.toFixed(1)} · {coach.yearsExperience} years</p>
        </div>
      </div>
      <p className="mx-5 mt-4 text-sm leading-relaxed text-slate">{coach.bio}</p>
      <div className="mt-3 flex flex-wrap gap-1.5 px-5">{coach.specialties.map((s) => <Pill key={s} tone="blue">{s}</Pill>)}</div>

      <div className="mx-5 mt-5 grid grid-cols-2 divide-x divide-hairline rounded-xl border border-hairline bg-white py-3 text-center">
        <div><p className="text-xl font-semibold text-graphite">{coachClients(state).length}</p><p className="text-xs text-slate">clients</p></div>
        <div><p className="text-xl font-semibold text-graphite">{formatEGP(coach.ptPricePerSession)}</p><p className="text-xs text-slate">per PT session</p></div>
      </div>

      <SectionLabel>Demo: view as another coach</SectionLabel>
      <Group>
        {trainers.map((t) => (
          <button key={t.id} onClick={() => { switchCoach(t.id); toast(`Now viewing as ${t.name}.`, "info"); }}
            className={cn("flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-paper/70")}>
            <Avatar src={t.photo} name={t.name} size={36} />
            <span className="min-w-0 flex-1 truncate font-medium text-graphite">{t.name}</span>
            {t.id === id && <Pill tone="blue">Signed in</Pill>}
          </button>
        ))}
      </Group>
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Sample coaches · photos are illustrative</p>
    </div>
  );
}
