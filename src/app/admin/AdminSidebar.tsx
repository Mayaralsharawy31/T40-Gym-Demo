"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { adminNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-ink-900 md:flex">
      <div className="px-6 py-6">
        <Logo size="md" withTagline />
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {adminNav.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active ? "bg-blue-500/10 text-blue-300 ring-1 ring-blue-500/30" : "text-steel-300 hover:bg-white/5 hover:text-bone",
              )}
            >
              <Icon name={item.icon} className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-xl border border-line p-3">
        <Avatar initials="GM" size="sm" accent="blue" />
        <div className="text-xs">
          <p className="font-semibold">Gym Manager</p>
          <p className="text-steel-400">Front desk · Admin</p>
        </div>
      </div>
    </aside>
  );
}
