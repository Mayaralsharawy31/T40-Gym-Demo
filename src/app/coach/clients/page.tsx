"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useDemoState } from "@/lib/store/demo-store";
import { coachClients, lastVisit } from "@/lib/store/coach";
import { planById } from "@/lib/store/selectors";
import { activePlan } from "@/lib/store/training-selectors";
import { cn, timeAgo } from "@/lib/utils";
import { Avatar, Empty, Group, Loading, PageHeader, Pill, Row, inputLight } from "@/app/app/ui";

/** The coach's clients, with search. */
export default function CoachClients() {
  const state = useDemoState();
  const [q, setQ] = useState("");
  if (!state) return <Loading />;
  const clients = coachClients(state).filter((m) => `${m.firstName} ${m.lastName}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="pb-10">
      <PageHeader title="Clients" />
      <div className="relative mx-5 mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients" className={cn(inputLight, "pl-9")} />
      </div>
      <div className="mt-4">
        {clients.length === 0 ? <Empty>No clients found.</Empty> : (
          <Group>
            {clients.map((m) => {
              const plan = activePlan(state, m.id);
              const visit = lastVisit(state, m.id);
              return (
                <Row key={m.id} href={`/coach/clients/${m.id}`}
                  leading={<Avatar name={`${m.firstName} ${m.lastName}`} />}
                  title={<>{m.firstName} {m.lastName}{m.id === state.currentMemberId && <span className="ml-1.5 text-xs font-normal text-slate">(demo member)</span>}</>}
                  subtitle={`${plan ? plan.title : "No plan"} · ${visit ? `visited ${timeAgo(visit)}` : "no visits yet"}`}
                  trailing={m.status !== "active" ? <Pill tone="amber">{m.status}</Pill> : <span className="text-xs text-slate">{planById(state, m.planId)?.name}</span>} />
              );
            })}
          </Group>
        )}
      </div>
    </div>
  );
}
