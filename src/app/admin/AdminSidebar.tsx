"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { adminNav } from "@/config/navigation";
import { useDemoState } from "@/lib/store/demo-store";
import { currentEmployee, hasPermission } from "@/lib/store/selectors";
import { cn } from "@/lib/utils";

/** Sidebar menu. Items are filtered by the signed-in employee's role permissions. */
export function AdminSidebar() {
  const pathname = usePathname();
  const state = useDemoState();
  const me = state && currentEmployee(state);
  const role = state && me && state.roles.find((r) => r.id === me.roleId);
  const items = state ? adminNav.filter((i) => !i.permission || hasPermission(state, i.permission)) : adminNav;

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-ink-900 md:flex">
      <div className="px-6 py-6">
        <Logo size="md" withTagline />
      </div>
      <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item) => {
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
        <Avatar initials={me?.initials ?? "··"} size="sm" accent="blue" />
        <div className="min-w-0 text-xs">
          <p className="truncate font-semibold">{me?.name ?? "Loading…"}</p>
          <p className="truncate text-steel-400">{role?.name ?? ""}</p>
        </div>
      </div>
    </aside>
  );
}
