"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Avatar, Badge, Button, Card, Skeleton, statusTone } from "@/components/ui";
import { toast } from "@/components/shared/Toaster";
import { approveRegistration, rejectRegistration, reviewRequest } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { hasPermission, planById } from "@/lib/store/selectors";
import { cn, formatDate, formatEGP, initials, timeAgo } from "@/lib/utils";
import type { DemoState, MembershipRequest } from "@/types";

const TABS = [
  { id: "registrations", label: "Online sign-ups" },
  { id: "renewal", label: "Renewals" },
  { id: "freeze", label: "Freezes" },
] as const;
const METHOD: Record<string, string> = { card: "Card", instapay: "InstaPay", "vodafone-cash": "Vodafone Cash" };

/** Online registrations from the website plus renewal and freeze requests from the member app. */
export default function AdminRequests() {
  const state = useDemoState();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("registrations");

  if (!state) return <div className="p-6 md:p-10"><Skeleton className="h-96" /></div>;
  if (!hasPermission(state, "requests.review")) return <div className="p-10 text-steel-300">Your role does not include requests.</div>;

  const pending = {
    registrations: state.registrations.filter((r) => r.status === "pending").length,
    renewal: state.requests.filter((r) => r.type === "renewal" && r.status === "pending").length,
    freeze: state.requests.filter((r) => r.type === "freeze" && r.status === "pending").length,
  };

  return (
    <div className="p-6 md:p-10">
      <header className="mb-8">
        <p className="text-eyebrow">Front desk</p>
        <h1 className="text-display mt-2 text-5xl">Requests</h1>
        <p className="mt-2 text-sm text-steel-300">Approving a sign-up creates the member. Approving a renewal or freeze updates the member app.</p>
      </header>

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
            className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", tab === t.id ? "border-blue-500/60 bg-blue-500/15 text-bone" : "border-line text-steel-300 hover:text-bone")}>
            {t.label}{pending[t.id] > 0 && <span className="ml-2 rounded-full bg-warning/20 px-1.5 text-xs text-warning">{pending[t.id]}</span>}
          </button>
        ))}
      </div>

      {tab === "registrations" ? <Registrations state={state} /> : <MemberRequests state={state} type={tab} />}
    </div>
  );
}

function Registrations({ state }: { state: DemoState }) {
  const list = [...state.registrations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Card className="divide-y divide-line">
      {list.map((r) => {
        const plan = planById(state, r.planId);
        return (
          <div key={r.id} className="flex flex-wrap items-center gap-4 p-5">
            <Avatar initials={initials(r.firstName, r.lastName)} />
            <div className="min-w-[14rem] flex-1">
              <p className="font-medium">{r.firstName} {r.lastName}</p>
              <p className="text-xs text-steel-400">{r.phone} · {r.email}</p>
            </div>
            <div className="min-w-[12rem] text-sm">
              <p>{plan?.name ?? "Package"} · starts {formatDate(r.startDate)}</p>
              <p className="text-xs text-steel-400">
                {r.payment ? <>Paid online {formatEGP(r.payment.amount)} · {METHOD[r.payment.method]} · {r.payment.reference}</> : "Pays at the gym"}
              </p>
            </div>
            <span className="w-20 text-xs text-steel-400">{timeAgo(r.createdAt)}</span>
            {r.status === "pending" ? (
              <div className="ml-auto flex gap-2">
                <Button size="sm" icon={<Check className="size-4" />} onClick={() => { approveRegistration(r.id); toast(`${r.firstName} is now a member.`); }}>Approve</Button>
                <Button size="sm" variant="ghost" icon={<X className="size-4" />} onClick={() => rejectRegistration(r.id)}>Reject</Button>
              </div>
            ) : (
              <Badge className="ml-auto" tone={r.status === "approved" ? "success" : "neutral"}>{r.status}</Badge>
            )}
          </div>
        );
      })}
      {list.length === 0 && <p className="p-10 text-center text-steel-400">No online sign-ups yet.</p>}
    </Card>
  );
}

function MemberRequests({ state, type }: { state: DemoState; type: MembershipRequest["type"] }) {
  const list = state.requests.filter((r) => r.type === type).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Card className="divide-y divide-line">
      {list.map((r) => {
        const m = state.members.find((x) => x.id === r.memberId);
        const plan = r.planId ? planById(state, r.planId) : undefined;
        return (
          <div key={r.id} className="flex flex-wrap items-center gap-4 p-5">
            <Avatar initials={m ? initials(m.firstName, m.lastName) : "?"} />
            <div className="min-w-[14rem] flex-1">
              <p className="font-medium">{m?.firstName} {m?.lastName}</p>
              <p className="text-xs text-steel-400">Membership ends {m ? formatDate(m.membershipEndsAt, { day: "numeric", month: "short", year: "numeric" }) : "–"}</p>
            </div>
            <p className="min-w-[12rem] text-sm">
              {type === "renewal" ? <>Renew on {plan?.name ?? "current package"}{plan && <span className="block text-xs text-steel-400">{formatEGP(plan.priceMonthly * plan.durationMonths)}</span>}</> : <>{r.freezeDays} days from {r.freezeFrom ? formatDate(r.freezeFrom) : "–"}{r.reason && <span className="block text-xs text-steel-400">{r.reason}</span>}</>}
            </p>
            <span className="w-20 text-xs text-steel-400">{timeAgo(r.createdAt)}</span>
            {r.status === "pending" ? (
              <div className="ml-auto flex gap-2">
                <Button size="sm" icon={<Check className="size-4" />} onClick={() => reviewRequest(r.id, "approved")}>Approve</Button>
                <Button size="sm" variant="ghost" icon={<X className="size-4" />} onClick={() => reviewRequest(r.id, "rejected")}>Reject</Button>
              </div>
            ) : (
              <Badge className="ml-auto" tone={statusTone[r.status] ?? (r.status === "approved" ? "success" : "neutral")}>{r.status}</Badge>
            )}
          </div>
        );
      })}
      {list.length === 0 && <p className="p-10 text-center text-steel-400">No {type} requests.</p>}
    </Card>
  );
}
