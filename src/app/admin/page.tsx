"use client";

import { CalendarCheck, Inbox, ScanLine, Users, Wallet } from "lucide-react";
import { Avatar, Badge, Card, CardBody, CardHeader, CardTitle, Skeleton, StatCard, statusTone } from "@/components/ui";
import { useDemoState } from "@/lib/store/demo-store";
import { activeMembers, checkInsToday, revenueThisMonth, upcomingSessions } from "@/lib/store/selectors";
import { formatEGP, initials, timeAgo } from "@/lib/utils";

/**
 * Dashboard overview: FOUNDATION PREVIEW.
 * KPI cards and two live feeds, all computed from the shared store.
 */
export default function AdminOverview() {
  const state = useDemoState();

  return (
    <div className="p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-eyebrow">Management</p>
          <h1 className="text-display mt-2 text-5xl">Overview</h1>
        </div>
        <Badge tone="success" dot>Live demo data</Badge>
      </header>

      {!state ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active members" value={activeMembers(state).length} icon={Users} delta={6} hint="vs last month" />
            <StatCard label="Check-ins today" value={checkInsToday(state).length} icon={ScanLine} delta={12} hint="vs yesterday" />
            <StatCard label="Revenue this month" value={formatEGP(revenueThisMonth(state))} icon={Wallet} delta={9} hint="vs last month" />
            <StatCard label="Upcoming classes" value={upcomingSessions(state).length} icon={CalendarCheck} hint="scheduled sessions" />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Latest check-ins</CardTitle><ScanLine className="size-4 text-steel-400" /></CardHeader>
              <CardBody className="space-y-3">
                {state.checkIns.slice(0, 6).map((c) => {
                  const m = state.members.find((x) => x.id === c.memberId);
                  if (!m) return null;
                  return (
                    <div key={c.id} className="flex items-center gap-3">
                      <Avatar initials={initials(m.firstName, m.lastName)} size="sm" />
                      <span className="flex-1 text-sm">{m.firstName} {m.lastName}</span>
                      <span className="text-xs text-steel-400">{timeAgo(c.at)}</span>
                    </div>
                  );
                })}
              </CardBody>
            </Card>
            <Card>
              <CardHeader><CardTitle>New leads</CardTitle><Inbox className="size-4 text-steel-400" /></CardHeader>
              <CardBody className="space-y-3">
                {state.leads.slice(0, 6).map((l) => (
                  <div key={l.id} className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{l.name}</p>
                      <p className="truncate text-xs text-steel-400">{l.interest} · {l.source}</p>
                    </div>
                    <Badge tone={statusTone[l.status]}>{l.status}</Badge>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
