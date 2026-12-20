"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { SmartLink } from "@/components/shared/SmartLink";
import { appNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

/** Sticky bottom navigation: stays in view while the page scrolls. */
export function AppTabBar() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-30 border-t border-line bg-ink-900/95 px-3 pb-6 pt-2 backdrop-blur-xl md:pb-5">
      <ul className="flex justify-between">
        {appNav.filter((i) => i.tab).map((item) => {
          const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
          const isCheckIn = item.href === "/app/check-in";
          return (
            <li key={item.href} className="flex-1">
              <SmartLink href={item.href} className={cn("flex flex-col items-center gap-1 py-1 text-[0.7rem] font-medium", active ? "text-blue-400" : "text-steel-300")}>
                {isCheckIn ? (
                  <span className="-mt-6 grid size-14 place-items-center rounded-full bg-blue-500 text-white shadow-glow ring-4 ring-ink-900">
                    <Icon name={item.icon} className="size-6" />
                  </span>
                ) : (
                  <Icon name={item.icon} className="size-5" />
                )}
                {item.label}
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
