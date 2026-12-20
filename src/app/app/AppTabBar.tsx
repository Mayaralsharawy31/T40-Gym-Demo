"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { SmartLink } from "@/components/shared/SmartLink";
import { appNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

/** Minimal sticky bottom navigation: five equal tabs, icon + label, blue when active. */
export function AppTabBar() {
  const pathname = usePathname();
  // The workout logger is a focused, full-screen flow with its own bottom bar.
  if (pathname.startsWith("/app/training/workout")) return null;
  return (
    <nav aria-label="Member app" className="sticky bottom-0 z-30 border-t border-hairline bg-white/90 pb-6 pt-1.5 backdrop-blur-xl md:pb-4">
      <ul className="flex">
        {appNav.filter((i) => i.tab).map((item) => {
          const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <SmartLink
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-1 text-[0.68rem] font-medium transition-colors",
                  active ? "text-blue-600" : "text-slate hover:text-graphite",
                )}
              >
                <Icon name={item.icon} className="size-[22px]" strokeWidth={active ? 2.1 : 1.7} />
                {item.label}
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
