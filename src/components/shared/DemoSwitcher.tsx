"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Globe, LayoutDashboard, Palette, RotateCcw, Smartphone, X, Layers } from "lucide-react";
import { resetDemo } from "@/lib/store/demo-store";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Website", icon: Globe, match: (p: string) => !p.startsWith("/app") && !p.startsWith("/admin") && !p.startsWith("/design") },
  { href: "/app", label: "Member app", icon: Smartphone, match: (p: string) => p.startsWith("/app") },
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, match: (p: string) => p.startsWith("/admin") },
  { href: "/design", label: "Design system", icon: Palette, match: (p: string) => p.startsWith("/design") },
];

/**
 * Floating presenter control, visible on every screen. Lets whoever is giving
 * the pitch jump between the three interfaces and reset the demo data.
 */
export function DemoSwitcher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("fixed left-1/2 z-50 -translate-x-1/2 print:hidden", pathname.startsWith("/app") ? "bottom-28 md:bottom-4" : "bottom-4")}>
      {open ? (
        <div className="flex items-center gap-1 rounded-full border border-line-strong bg-ink-800/90 p-1.5 shadow-card backdrop-blur-xl animate-fade-up">
          {links.map(({ href, label, icon: Icon, match }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-colors",
                match(pathname) ? "bg-blue-500 text-white" : "text-steel-200 hover:bg-white/5",
              )}
            >
              <Icon className="size-4" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-line-strong" />
          <button
            onClick={() => {
              if (confirm("Reset all demo data to its original state?")) resetDemo();
            }}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-steel-300 hover:bg-white/5"
            title="Reset demo data"
          >
            <RotateCcw className="size-4" />
          </button>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 text-steel-400 hover:bg-white/5" title="Hide">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-line-strong bg-ink-800/90 px-4 py-2 text-xs font-semibold text-steel-200 shadow-card backdrop-blur-xl hover:text-bone"
        >
          <Layers className="size-4 text-blue-400" /> Demo
        </button>
      )}
    </div>
  );
}
