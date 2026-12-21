"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CalendarCheck, CreditCard, Megaphone, RefreshCw, UserCheck } from "lucide-react";
import { markNotificationsRead } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { memberNotifications, type AppNotification } from "@/lib/store/notifications";
import { cn, timeAgo } from "@/lib/utils";
import { Empty, Loading, PageHeader } from "../ui";

const ICON = { announcement: Megaphone, request: RefreshCw, pt: UserCheck, class: CalendarCheck, membership: Bell, payment: CreditCard };

/** Notifications: derived from the shared store. Opening the screen marks them read. */
export default function NotificationsPage() {
  const state = useDemoState();
  // Remember what was unread when the screen opened, then mark everything read.
  const [since, setSince] = useState<number | null>(null);
  const ready = !!state;
  useEffect(() => {
    if (!ready) return;
    setSince(state?.notificationsReadAt ? new Date(state.notificationsReadAt).getTime() : 0);
    markNotificationsRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!state) return <Loading />;
  const list = memberNotifications(state);

  return (
    <div className="pb-10">
      <PageHeader title="Notifications" back="/app" />
      <div className="mt-4">
        {list.length === 0 ? <Empty>You&apos;re all caught up.</Empty> : (
          <ul className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
            {list.map((n) => <Item key={n.id} n={n} unread={since !== null && new Date(n.at).getTime() > since} />)}
          </ul>
        )}
      </div>
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Choose what you hear about in Profile · Settings</p>
    </div>
  );
}

function Item({ n, unread }: { n: AppNotification; unread: boolean }) {
  const Icon = ICON[n.kind];
  const body = (
    <div className="flex gap-3 px-4 py-3.5">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", unread ? "bg-blue-600 text-white" : "bg-black/[0.05] text-slate")}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={cn("text-graphite", unread ? "font-semibold" : "font-medium")}>{n.title}</p>
          <span className="shrink-0 text-xs text-slate">{timeAgo(n.at)}</span>
        </div>
        <p className="mt-0.5 text-sm leading-snug text-slate">{n.body}</p>
      </div>
    </div>
  );
  return <li>{n.href ? <Link href={n.href} className="block hover:bg-paper/70">{body}</Link> : body}</li>;
}
