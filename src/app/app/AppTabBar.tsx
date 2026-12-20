"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { appNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function AppTabBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[430px] border-t border-line bg-ink-900/90 px-3 pb-6 pt-2 backdrop-blur-xl md:absolute md:pb-5">
      <ul className="flex justify-between">
        {appNav.filter((i) => i.tab).map((item) => {
          const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
          const isCheckIn = item.href === "/app/check-in";
          return (
            <li key={item.href} className="flex-1">
              <Link href={item.href} className={cn("flex flex-col items-center gap-1 py-1 text-[0.65rem] font-medium", active ? "text-blue-400" : "text-steel-400")}>
                {isCheckIn ? (
                  <span className="-mt-6 grid size-14 place-items-center rounded-full bg-blue-500 text-white shadow-glow">
                    <Icon name={item.icon} className="size-6" />
                  </span>
                ) : (
                  <Icon name={item.icon} className="size-5" />
                )}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
