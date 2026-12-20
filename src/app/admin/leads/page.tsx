"use client";

import { useState } from "react";
import { CalendarClock, MessageCircle, Phone } from "lucide-react";
import { Badge, Card, Select, Skeleton, statusTone } from "@/components/ui";
import { updateLeadStatus } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { hasPermission } from "@/lib/store/selectors";
import { whatsappLink } from "@/lib/schedule";
import { cn, formatTime, timeAgo } from "@/lib/utils";
import type { Lead } from "@/types";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "trial", label: "Free trials" },
  { id: "pt", label: "Personal training" },
  { id: "contact", label: "Messages" },
] as const;
const STATUSES: Lead["status"][] = ["new", "contacted", "trial-booked", "converted", "lost"];
const KIND_LABEL: Record<string, string> = { trial: "Free trial", pt: "PT request", contact: "Message" };

/** Leads from the website: free trials (incl. class bookings), PT requests and contact messages. */
export default function AdminLeads() {
  const state = useDemoState();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  if (!state) return <div className="p-6 md:p-10"><Skeleton className="h-96" /></div>;
  if (!hasPermission(state, "leads.manage")) return <div className="p-10 text-steel-300">Your role does not include leads.</div>;

  const kindOf = (l: Lead) => l.kind ?? (l.preferredDate ? "trial" : "contact");
  const list = state.leads.filter((l) => filter === "all" || kindOf(l) === filter);
  const count = (id: string) => (id === "all" ? state.leads.length : state.leads.filter((l) => kindOf(l) === id).length);
  const fresh = state.leads.filter((l) => l.status === "new").length;

  return (
    <div className="p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-eyebrow">Sales</p>
          <h1 className="text-display mt-2 text-5xl">Leads</h1>
          <p className="mt-2 text-sm text-steel-300">Free trials, class bookings, personal training requests and messages from the website.</p>
        </div>
        <Badge tone={fresh ? "blue" : "success"} dot={fresh > 0}>{fresh} new</Badge>
      </header>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}
            className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", filter === f.id ? "border-blue-500/60 bg-blue-500/15 text-bone" : "border-line text-steel-300 hover:text-bone")}>
            {f.label} <span className="ml-1 text-steel-400">{count(f.id)}</span>
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[50rem] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-steel-400">
              <tr><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Request</th><th className="px-5 py-3 font-medium">Preferred time</th><th className="px-5 py-3 font-medium">Received</th><th className="px-5 py-3 font-medium">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((l) => (
                <tr key={l.id} className={cn("align-top", l.status === "new" && "bg-blue-500/[0.04]")}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{l.name}</p>
                    <p className="mt-1 flex items-center gap-3 text-xs text-steel-400">
                      <span className="flex items-center gap-1"><Phone className="size-3" />{l.phone}</span>
                      <a href={whatsappLink(l.phone.startsWith("0") ? `+2${l.phone}` : l.phone, `Hi ${l.name.split(" ")[0]}, this is T40 Gym.`)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-300 hover:text-blue-200"><MessageCircle className="size-3" />WhatsApp</a>
                    </p>
                  </td>
                  <td className="max-w-sm px-5 py-4">
                    <p className="flex items-center gap-2"><Badge tone={kindOf(l) === "trial" ? "blue" : kindOf(l) === "pt" ? "amber" : "neutral"}>{KIND_LABEL[kindOf(l)]}</Badge>{l.interest}</p>
                    {l.note && <p className="mt-1.5 text-xs leading-relaxed text-steel-400">{l.note}</p>}
                  </td>
                  <td className="px-5 py-4 text-steel-300">
                    {l.preferredDate ? <span className="flex items-center gap-1.5"><CalendarClock className="size-3.5" />{new Date(l.preferredDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, {formatTime(l.preferredDate)}</span> : "–"}
                  </td>
                  <td className="px-5 py-4 text-steel-400">{timeAgo(l.createdAt)}<span className="block text-xs capitalize">{l.source}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Badge tone={statusTone[l.status]} className="hidden xl:inline-flex">{l.status.replace("-", " ")}</Badge>
                      <Select value={l.status} onChange={(e) => updateLeadStatus(l.id, e.target.value as Lead["status"])} aria-label={`Status for ${l.name}`} className="h-9 w-36 py-0 text-sm capitalize">
                        {STATUSES.map((s) => <option key={s} value={s}>{s.replace("-", " ")}</option>)}
                      </Select>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-steel-400">Nothing here yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
