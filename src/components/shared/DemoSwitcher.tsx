"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dumbbell, Globe, LayoutDashboard, Palette, RotateCcw, Smartphone, X, Layers } from "lucide-react";
import { resetDemo } from "@/lib/store/demo-store";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Website", icon: Globe, match: (p: string) => !p.startsWith("/app") && !p.startsWith("/admin") && !p.startsWith("/design") && !p.startsWith("/coach") },
  { href: "/app", label: "Member app", icon: Smartphone, match: (p: string) => p.startsWith("/app") },
  { href: "/coach", label: "Coach app", icon: Dumbbell, match: (p: string) => p.startsWith("/coach") },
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
    // Always outside the content: bottom-right on desktop. In the full-screen
    // mobile app it sits at the very top so it never covers app controls.
    <div
      className={cn(
        "fixed z-50 print:hidden",
        pathname.startsWith("/app") || pathname.startsWith("/coach") ? "left-1/2 top-1.5 -translate-x-1/2 md:left-auto md:right-5 md:top-auto md:bottom-5 md:translate-x-0" : "bottom-5 right-5",
      )}
    >
      {open ? (
        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#17181c]/95 p-1.5 shadow-lg backdrop-blur-xl animate-fade-up">
          {links.map(({ href, label, icon: Icon, match }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-colors",
                match(pathname) ? "bg-[#2f6bff] text-white" : "text-[#c9ccd2] hover:bg-white/5",
              )}
            >
              <Icon className="size-4" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-white/15" />
          <button
            onClick={() => {
              if (confirm("Reset all demo data to its original state?")) resetDemo();
            }}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#9a9ea7] hover:bg-white/5"
            title="Reset demo data"
          >
            <RotateCcw className="size-4" />
          </button>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 text-[#9a9ea7] hover:bg-white/5" title="Hide">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-[#17181c]/90 px-3 py-1.5 text-xs font-semibold text-[#c9ccd2] shadow-lg backdrop-blur-xl hover:text-white md:px-4 md:py-2"
        >
          <Layers className="size-4 text-[#6f9dff]" /> Demo
        </button>
      )}
    </div>
  );
}
