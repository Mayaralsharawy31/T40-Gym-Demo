"use client";

import Link from "next/link";
import { ArrowRight, Check, Handshake, Tag } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { DemoTag } from "@/components/shared/DemoTag";
import { seedPlans } from "@/data/gym";
import { useDemoState } from "@/lib/store/demo-store";
import { activePlans, memberOffers } from "@/lib/store/selectors";
import { cn, formatEGP } from "@/lib/utils";

/** Membership previews on the homepage (live packages from the store). */
export function HomePlans() {
  const state = useDemoState();
  const plans = (state ? activePlans(state) : seedPlans.filter((p) => p.active)).slice(0, 3);
  return (
    <section className="led-divider bg-ink-900">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />Membership<DemoTag label="Sample prices" className="ml-0 normal-case tracking-normal" /></p>
            <h2 className="text-display text-5xl md:text-7xl">Pick your plan</h2>
          </div>
          <Link href="/membership" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300">
            Compare packages <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-3">
          {plans.map((p) => (
            <Link key={p.id} href={`/join?plan=${p.id}`} className={cn("group flex flex-col p-7 transition-colors md:p-8", p.highlighted ? "bg-blue-500/[0.08] hover:bg-blue-500/[0.12]" : "bg-ink-800 hover:bg-ink-700")}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-3xl font-bold uppercase tracking-tight">{p.name}</h3>
                {p.badge && <span className="rounded-full bg-blue-500 px-2.5 py-0.5 text-xs font-semibold text-white">{p.badge}</span>}
              </div>
              <p className="mt-4 font-display text-4xl font-bold">{formatEGP(p.priceMonthly)}<span className="ml-1 font-sans text-sm font-normal text-steel-400">/ month</span></p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-steel-300">
                {p.features.slice(0, 3).map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-blue-400" />{f}</li>)}
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 group-hover:text-blue-300">Join online <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Offers & partnerships teaser: one line per offer, no extra cards. */
export function HomeOffers() {
  const state = useDemoState();
  const offers = state ? memberOffers(state) : [];
  const promo = offers.filter((o) => !o.partner && o.audience === "public").slice(0, 2);
  const partners = offers.filter((o) => o.partner).slice(0, 3);
  return (
    <section className="led-divider bg-ink-800">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:px-8 md:py-28 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="text-eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />Offers & partners<DemoTag label="Sample offers" className="ml-0 normal-case tracking-normal" /></p>
          <h2 className="text-display text-5xl md:text-7xl">Extra perks</h2>
          <p className="mt-4 max-w-md leading-relaxed text-steel-300">Seasonal promotions and discounts with local partners, exclusive to T40 members.</p>
          <Link href="/offers" className={buttonClasses({ variant: "outline", className: "mt-8" })}>All offers</Link>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {promo.map((o) => (
            <Link key={o.id} href="/offers" className="group flex items-start gap-4 py-5">
              <Tag className="mt-1 size-4 shrink-0 text-blue-400" />
              <span className="flex-1"><span className="block font-semibold group-hover:text-blue-300">{o.title}</span><span className="text-sm text-steel-400">{o.description}</span></span>
            </Link>
          ))}
          {partners.map((o) => (
            <Link key={o.id} href="/offers" className="group flex items-start gap-4 py-5">
              <Handshake className="mt-1 size-4 shrink-0 text-blue-400" />
              <span className="flex-1"><span className="block font-semibold group-hover:text-blue-300">{o.title}</span><span className="text-sm text-steel-400">{o.partner}</span></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
