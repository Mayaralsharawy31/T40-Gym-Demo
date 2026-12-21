"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Inbox, User, Users } from "lucide-react";
import { useDemoState } from "@/lib/store/demo-store";
import { coachPTRequests } from "@/lib/store/coach";
import { logsToReview } from "@/lib/store/training-selectors";
import { currentCoachId } from "@/lib/store/coach";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/coach", label: "Today", icon: CalendarDays },
  { href: "/coach/requests", label: "Requests", icon: Inbox },
  { href: "/coach/clients", label: "Clients", icon: Users },
  { href: "/coach/profile", label: "Profile", icon: User },
];

/** Bottom tab bar for the coach app, with a badge on Requests. */
export function CoachTabBar() {
  const pathname = usePathname();
  const state = useDemoState();
  const pending = state ? coachPTRequests(state).length + logsToReview(state, currentCoachId(state)).length : 0;
  return (
    <nav aria-label="Coach app" className="sticky bottom-0 z-30 border-t border-hairline bg-white/90 pb-6 pt-1.5 backdrop-blur-xl md:pb-4">
      <ul className="flex">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === "/coach" ? pathname === "/coach" || pathname.startsWith("/coach/class") : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link href={href} aria-current={active ? "page" : undefined}
                className={cn("relative flex min-h-11 flex-col items-center justify-center gap-1 text-[0.68rem] font-medium transition-colors", active ? "text-blue-600" : "text-slate hover:text-graphite")}>
                <Icon className="size-[22px]" strokeWidth={active ? 2.1 : 1.7} />
                {label}
                {href === "/coach/requests" && pending > 0 && (
                  <span className="absolute left-1/2 top-0 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-blue-600 px-1 text-[0.6rem] font-semibold text-white">{pending}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
