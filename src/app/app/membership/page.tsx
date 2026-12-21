"use client";

import { useState } from "react";
import { Check, QrCode, Snowflake, RefreshCw, Wallet } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { requestFreeze, requestRenewal } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { activePlans, currentMember, memberRequests, planById } from "@/lib/store/selectors";
import { cn, formatDate, formatEGP } from "@/lib/utils";
import type { MembershipPlan } from "@/types";
import { Empty, Group, Loading, PageHeader, Pill, Row, SectionLabel, Sheet, btnPrimary, btnSecondary, fmtDay, inputLight } from "../ui";

const DAY = 86_400_000;

/** Membership: plan details, renewal and freeze requests (reviewed in the dashboard). */
export default function MembershipPage() {
  const state = useDemoState();
  const [sheet, setSheet] = useState<"renew" | "freeze" | null>(null);
  if (!state) return <Loading />;

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const daysLeft = Math.ceil((new Date(me.membershipEndsAt).getTime() - Date.now()) / DAY);
  const requests = memberRequests(state);
  const pending = (type: "renewal" | "freeze") => requests.some((r) => r.type === type && r.status === "pending");

  return (
    <div className="pb-10">
      <PageHeader title="Membership" back="/app/profile" />

      <div className="mx-5 mt-4 rounded-xl border border-hairline bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate">Current plan</p>
            <p className="text-xl font-semibold text-graphite">{plan?.name}</p>
          </div>
          <Pill tone={me.status === "active" ? "green" : me.status === "frozen" ? "blue" : "amber"}>{me.status}</Pill>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-hairline pt-3 text-sm">
          <div><p className="text-xs text-slate">Valid until</p><p className="font-medium text-graphite">{formatDate(me.membershipEndsAt, { day: "numeric", month: "long", year: "numeric" })}</p></div>
          <div><p className="text-xs text-slate">Days left</p><p className={cn("font-medium", daysLeft <= 7 ? "text-amber-600" : "text-graphite")}>{Math.max(0, daysLeft)}</p></div>
          <div><p className="text-xs text-slate">Price</p><p className="font-medium text-graphite">{plan && formatEGP(plan.priceMonthly)} / month</p></div>
          <div><p className="text-xs text-slate">Freeze allowance</p><p className="font-medium text-graphite">{plan?.maxFreezeDays ?? 0} days</p></div>
        </div>
        {plan && (
          <ul className="mt-3 space-y-1.5 border-t border-hairline pt-3">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-graphite"><Check className="mt-0.5 size-4 shrink-0 text-blue-600" />{f}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 px-5">
        <button className={btnPrimary} disabled={pending("renewal")} onClick={() => setSheet("renew")}>
          <RefreshCw className="size-4" /> {pending("renewal") ? "Renewal sent" : "Renew"}
        </button>
        <button className={btnSecondary} disabled={pending("freeze") || me.status === "frozen" || !plan?.maxFreezeDays} onClick={() => setSheet("freeze")}>
          <Snowflake className="size-4" /> {pending("freeze") ? "Freeze sent" : "Freeze"}
        </button>
      </div>

      <div className="mt-4">
        <Group>
          <Row href="/app/check-in" title="Digital membership card" leading={<QrCode className="size-5 text-blue-600" />} />
          <Row href="/app/payments" title="Payment history" leading={<Wallet className="size-5 text-blue-600" />} />
        </Group>
      </div>

      <SectionLabel>Requests</SectionLabel>
      {requests.length === 0 ? (
        <Empty>Renewal and freeze requests you send show here.</Empty>
      ) : (
        <Group>
          {requests.map((r) => (
            <div key={r.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-graphite">
                  {r.type === "renewal" ? `Renewal · ${planById(state, r.planId ?? me.planId)?.name}` : `Freeze · ${r.freezeDays} days`}
                </p>
                <p className="truncate text-xs text-slate">
                  Sent {fmtDay(r.createdAt)}{r.type === "freeze" && r.freezeFrom ? ` · from ${fmtDay(r.freezeFrom)}` : ""}
                </p>
              </div>
              <Pill tone={r.status === "approved" ? "green" : r.status === "rejected" ? "red" : "amber"}>{r.status === "pending" ? "Waiting" : r.status}</Pill>
            </div>
          ))}
        </Group>
      )}
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Requests go to the front desk in the management dashboard · sample prices</p>

      <RenewSheet open={sheet === "renew"} onClose={() => setSheet(null)} currentPlanId={me.planId} plans={activePlans(state)} />
      <FreezeSheet open={sheet === "freeze"} onClose={() => setSheet(null)} maxDays={plan?.maxFreezeDays ?? 0} />
    </div>
  );

}

function RenewSheet({ open, onClose, currentPlanId, plans }: { open: boolean; onClose: () => void; currentPlanId: string; plans: MembershipPlan[] }) {
  const [pick, setPick] = useState(plans.some((p) => p.id === currentPlanId) ? currentPlanId : plans[0]?.id);
  const chosen = plans.find((p) => p.id === pick);
  return (
    <Sheet open={open} onClose={onClose} title="Renew membership">
      <div className="space-y-2 px-5 pt-4">
        {plans.map((p) => (
          <button key={p.id} onClick={() => setPick(p.id)} aria-pressed={pick === p.id}
            className={cn("flex w-full items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-left ring-1 ring-inset", pick === p.id ? "ring-2 ring-blue-600" : "ring-hairline")}>
            <span className="min-w-0">
              <span className="block font-medium text-graphite">{p.name}{p.id === currentPlanId && <span className="ml-2 text-xs font-normal text-slate">Current</span>}</span>
              <span className="block truncate text-xs text-slate">{p.description}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-graphite">{formatEGP(p.priceMonthly * p.durationMonths)}</span>
          </button>
        ))}
        <button className={cn(btnPrimary, "mt-3 w-full")} disabled={!chosen} onClick={() => {
          if (!chosen) return;
          requestRenewal(chosen.id);
          toast("Renewal request sent. Pay at the front desk or when they confirm it.");
          onClose();
        }}>
          Send renewal request
        </button>
        <p className="text-center text-xs text-slate">The front desk confirms it and records the payment. No payment is taken in the app.</p>
      </div>
    </Sheet>
  );
}

function FreezeSheet({ open, onClose, maxDays }: { open: boolean; onClose: () => void; maxDays: number }) {
  const tomorrow = new Date(Date.now() + DAY).toISOString().slice(0, 10);
  const [from, setFrom] = useState(tomorrow);
  const options = [7, 14, 21, 30].filter((d) => d <= maxDays);
  const [days, setDays] = useState(options[0] ?? maxDays);
  const [reason, setReason] = useState("");
  return (
    <Sheet open={open} onClose={onClose} title="Freeze membership">
      <div className="space-y-4 px-5 pt-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-graphite">Start date</span>
          <input type="date" min={tomorrow} value={from} onChange={(e) => setFrom(e.target.value)} className={cn(inputLight, "appearance-none")} />
        </label>
        <div>
          <p className="mb-1.5 text-sm font-semibold text-graphite">How long?</p>
          <div className="grid grid-cols-4 gap-2">
            {(options.length ? options : [maxDays]).map((d) => (
              <button key={d} onClick={() => setDays(d)} aria-pressed={days === d}
                className={cn("min-h-10 rounded-lg text-sm font-medium", days === d ? "bg-blue-600 text-white" : "bg-white text-graphite ring-1 ring-inset ring-hairline")}>
                {d} days
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-slate">Your plan allows up to {maxDays} days. Your end date moves by the same number of days.</p>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-graphite">Reason (optional)</span>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Travel, injury…" maxLength={80} className={inputLight} />
        </label>
        <button className={cn(btnPrimary, "w-full")} disabled={!from} onClick={() => {
          requestFreeze(new Date(`${from}T00:00:00`).toISOString(), days, reason.trim() || undefined);
          toast("Freeze request sent to the front desk.");
          onClose();
        }}>
          Send freeze request
        </button>
      </div>
    </Sheet>
  );
}
