"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, Handshake, Lock } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { DemoTag } from "@/components/shared/DemoTag";
import { useDemoState } from "@/lib/store/demo-store";
import { memberOffers } from "@/lib/store/selectors";
import { formatDate } from "@/lib/utils";

const BENEFITS = [
  ["Member app", "Book classes, check in with your QR code and track your training."],
  ["Freeze when you travel", "Pause your membership from the app, up to your package's freeze days."],
  ["Monthly body assessment", "InBody scan and a progress check-in with a coach every month."],
  ["Priority class booking", "Hybrid and Elite members get first access to busy classes."],
];

/** Offers come from the shared store: anything posted in the dashboard's Offers & news shows here. */
export function OffersList() {
  const state = useDemoState();
  const live = state ? memberOffers(state) : [];
  const promos = live.filter((o) => !o.partner && o.audience === "public");
  const partners = live.filter((o) => o.partner);
  const memberOnly = live.filter((o) => !o.partner && o.audience === "members");

  return (
    <>
      <section className="led-divider bg-ink-900">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-display text-4xl md:text-5xl">Current promotions</h2>
            <p className="text-sm text-steel-400">All offers on this page are samples until T40 confirms them<DemoTag /></p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {!state && <div className="h-48 animate-pulse rounded-card bg-ink-800" />}
            {promos.map((o) => (
              <article key={o.id} className="led-hover flex flex-col rounded-card border border-line bg-ink-800 p-7">
                <h3 className="font-display text-3xl font-bold uppercase tracking-tight">{o.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-steel-300">{o.description}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <span className="flex items-center gap-2 text-sm text-steel-400"><CalendarClock className="size-4" />Until {formatDate(o.validUntil, { day: "numeric", month: "long" })}</span>
                  {o.code ? <span className="rounded-md border border-dashed border-blue-400/60 px-3 py-1 font-mono text-sm tracking-wider text-blue-300">{o.code}</span> : null}
                </div>
                <Link href="/join" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300">Join online <ArrowRight className="size-4" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="led-divider bg-ink-900">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
          <h2 className="text-display text-4xl md:text-5xl">Partner discounts</h2>
          <p className="mt-3 max-w-xl text-steel-300">Show your member QR code at our partners. Partner names are placeholders until T40 confirms its partnerships.</p>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {partners.map((o) => (
              <div key={o.id} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr_auto] sm:items-center sm:gap-6">
                <p className="flex items-center gap-2 text-sm font-semibold text-steel-200"><Handshake className="size-4 text-blue-400" />{o.partner}</p>
                <div>
                  <p className="font-semibold">{o.title}</p>
                  <p className="mt-1 text-sm text-steel-400">{o.description}</p>
                </div>
                <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-steel-400"><Lock className="size-3.5" />Members</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="led-divider bg-ink-900">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="text-display text-4xl md:text-5xl">Member benefits</h2>
            <p className="mt-3 max-w-md text-steel-300">Included with every membership, plus exclusive offers in the member app.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/join" className={buttonClasses({})}>Become a member</Link>
              <Link href="/free-trial" className={buttonClasses({ variant: "outline" })}>Try it free</Link>
            </div>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {BENEFITS.map(([t, d]) => (
              <div key={t} className="py-5"><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-steel-400">{d}</p></div>
            ))}
            {memberOnly.map((o) => (
              <div key={o.id} className="py-5">
                <p className="flex items-center gap-2 font-semibold">{o.title}<span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-blue-300">In the app</span></p>
                <p className="mt-1 text-sm text-steel-400">{o.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
