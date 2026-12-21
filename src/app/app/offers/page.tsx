"use client";

import { Copy } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { useDemoState } from "@/lib/store/demo-store";
import { memberOffers } from "@/lib/store/selectors";
import { formatDate } from "@/lib/utils";
import type { Offer } from "@/types";
import { Empty, Group, Loading, PageHeader, Pill, SectionLabel } from "../ui";

async function copy(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    toast(`Code ${code} copied.`);
  } catch {
    toast(`Your code is ${code}.`, "info");
  }
}

function OfferRow({ o }: { o: Offer }) {
  return (
    <div className="px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-graphite">{o.title}</p>
        {o.partner && <Pill tone="blue">Partner</Pill>}
      </div>
      <p className="mt-0.5 text-sm leading-snug text-slate">{o.description}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate">
        {o.code && (
          <button onClick={() => copy(o.code!)} className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-paper px-2 py-1 font-mono font-semibold text-graphite">
            {o.code} <Copy className="size-3 text-slate" />
          </button>
        )}
        {o.partner && <span>{o.partner}</span>}
        <span>Until {formatDate(o.validUntil)}</span>
      </div>
    </div>
  );
}

/** Member offers and partner discounts (all sample data until T40 confirms them). */
export default function OffersPage() {
  const state = useDemoState();
  if (!state) return <Loading />;
  const offers = memberOffers(state);
  const gym = offers.filter((o) => !o.partner);
  const partners = offers.filter((o) => o.partner);

  return (
    <div className="pb-10">
      <PageHeader title="Offers" back="/app/profile" subtitle="Show your check-in code to redeem" />
      <SectionLabel>T40 offers</SectionLabel>
      {gym.length ? <Group>{gym.map((o) => <OfferRow key={o.id} o={o} />)}</Group> : <Empty>No offers right now.</Empty>}
      <SectionLabel>Partner discounts</SectionLabel>
      {partners.length ? <Group>{partners.map((o) => <OfferRow key={o.id} o={o} />)}</Group> : <Empty>No partner discounts right now.</Empty>}
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">All offers and partners are samples until T40 confirms them</p>
    </div>
  );
}
