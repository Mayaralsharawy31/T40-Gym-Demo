"use client";

import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { DemoTag } from "@/components/shared/DemoTag";
import { planIncludesClasses, planPeriod, planTotal } from "@/components/site/plans";
import { seedPlans } from "@/data/gym";
import { useDemoState } from "@/lib/store/demo-store";
import { activePlans } from "@/lib/store/selectors";
import { cn, formatEGP } from "@/lib/utils";
import type { MembershipPlan } from "@/types";

const FAQ = [
  ["Can I freeze my membership?", "Yes. Each package includes freeze days you can request from the member app, for travel or illness."],
  ["Is there a joining fee?", "No joining fee in this demo. Final pricing and fees will be confirmed by T40."],
  ["How do I pay?", "Pay online when you sign up (simulated in this demo) or pay at reception on your first visit."],
  ["Can I try before I join?", "Yes. Book a free trial session and a coach will show you around."],
];

/** Packages come from the shared store, so changes made in the dashboard's Packages page show here. */
export function MembershipPlans() {
  const state = useDemoState();
  const plans = state ? activePlans(state) : seedPlans.filter((p) => p.active);

  const rows: { label: string; value: (p: MembershipPlan) => boolean | string }[] = [
    { label: "Open gym, all equipment", value: () => true },
    { label: "Member app & QR check-in", value: () => true },
    { label: "Group classes", value: (p) => (planIncludesClasses(p) ? "Unlimited" : false) },
    { label: "Personal training sessions", value: (p) => (p.ptSessionsIncluded ? `${p.ptSessionsIncluded} / month` : false) },
    { label: "Freeze days", value: (p) => `${p.maxFreezeDays} days` },
    { label: "Body assessment", value: () => "Monthly" },
  ];

  return (
    <>
      <section className="led-divider bg-ink-900">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <p className="text-sm text-steel-400">Prices and package details are sample data until T40 confirms them<DemoTag /></p>
          <div className={cn("mt-8 grid gap-5", plans.length >= 3 ? "lg:grid-cols-3" : "md:grid-cols-2")}>
            {plans.map((p) => (
              <article
                key={p.id}
                className={cn(
                  "led-hover relative flex flex-col rounded-card border p-7 md:p-8",
                  p.highlighted ? "border-blue-500/60 bg-gradient-to-b from-blue-500/10 to-ink-800" : "border-line bg-ink-800",
                )}
              >
                {p.badge && <span className="absolute -top-3 left-7 rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">{p.badge}</span>}
                <h2 className="font-display text-3xl font-bold uppercase tracking-tight">{p.name}</h2>
                <p className="mt-2 text-sm text-steel-300">{p.description}</p>
                <p className="mt-6 font-display text-5xl font-bold">{formatEGP(p.priceMonthly).replace("EGP ", "")}<span className="ml-2 text-base font-normal text-steel-400">EGP / month</span></p>
                {p.durationMonths > 1 && <p className="mt-1 text-sm text-steel-400">{formatEGP(planTotal(p))} billed every {planPeriod(p)}</p>}
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-steel-200"><Check className="mt-0.5 size-4 shrink-0 text-blue-400" />{f}</li>
                  ))}
                </ul>
                <Link href={`/join?plan=${p.id}`} className={buttonClasses({ variant: p.highlighted ? "primary" : "outline", className: "mt-8 w-full" })}>
                  Join with {p.name}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="led-divider bg-ink-800">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <h2 className="text-display text-4xl md:text-5xl">Compare packages</h2>
          <div className="-mx-5 mt-8 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="py-4 pr-4 font-medium text-steel-400">Included</th>
                  {plans.map((p) => <th key={p.id} className={cn("px-4 py-4 font-display text-xl font-bold uppercase tracking-tight", p.highlighted && "text-blue-300")}>{p.name}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.label}>
                    <td className="py-4 pr-4 text-steel-300">{r.label}</td>
                    {plans.map((p) => {
                      const v = r.value(p);
                      return (
                        <td key={p.id} className="px-4 py-4">
                          {v === true ? <Check className="size-4 text-blue-400" aria-label="Included" /> : v === false ? <Minus className="size-4 text-steel-400" aria-label="Not included" /> : <span className="text-bone">{v}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="py-4 pr-4 text-steel-300">Monthly price</td>
                  {plans.map((p) => <td key={p.id} className="px-4 py-4 font-semibold">{formatEGP(p.priceMonthly)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ + CTA */}
      <section className="led-divider bg-ink-900">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-display text-4xl md:text-5xl">Not sure yet?</h2>
            <p className="mt-4 max-w-md leading-relaxed text-steel-300">Try a session first. A coach will show you around and help you pick the right package.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/free-trial" className={buttonClasses({})}>Book a free trial</Link>
              <Link href="/contact" className={buttonClasses({ variant: "ghost" })}>Ask a question</Link>
            </div>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <span className="text-xl leading-none text-blue-400 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-steel-300">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
