"use client";

import { useDemoState } from "@/lib/store/demo-store";
import { memberPayments } from "@/lib/store/selectors";
import { formatEGP } from "@/lib/utils";
import { Empty, Group, Loading, PageHeader, Pill, fmtDay } from "../ui";

const METHOD = { cash: "Cash", card: "Card", instapay: "InstaPay", "vodafone-cash": "Vodafone Cash" } as const;

/** Payment history: everything recorded for this member, newest first. */
export default function PaymentsPage() {
  const state = useDemoState();
  if (!state) return <Loading />;
  const payments = memberPayments(state);
  const year = new Date().getFullYear();
  const total = payments.filter((p) => p.status === "paid" && new Date(p.paidAt).getFullYear() === year).reduce((s, p) => s + p.amount, 0);

  return (
    <div className="pb-10">
      <PageHeader title="Payments" back="/app/profile" />
      <div className="mx-5 mt-4 flex items-baseline justify-between">
        <span className="text-sm text-slate">Paid in {year}</span>
        <span className="text-xl font-semibold tabular-nums text-graphite">{formatEGP(total)}</span>
      </div>
      <div className="mt-4">
        {payments.length === 0 ? <Empty>No payments yet.</Empty> : (
          <Group>
            {payments.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-graphite">{p.description}</p>
                  <p className="truncate text-xs text-slate">{fmtDay(p.paidAt)} · {METHOD[p.method]}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold tabular-nums text-graphite">{formatEGP(p.amount)}</span>
                  {p.status !== "paid" && <Pill tone={p.status === "pending" ? "amber" : "slate"}>{p.status}</Pill>}
                </div>
              </div>
            ))}
          </Group>
        )}
      </div>
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Sample payment records · payments are taken at the front desk</p>
    </div>
  );
}
