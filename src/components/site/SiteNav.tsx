"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteNav } from "@/config/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/** Desktop links with the current page highlighted. */
export function DesktopNav() {
  const path = usePathname();
  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {siteNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(path, item.href) ? "page" : undefined}
          className={cn(
            "rounded-full px-2.5 py-2 text-sm transition-colors xl:px-3.5",
            isActive(path, item.href) ? "text-bone" : "text-steel-200 hover:text-bone",
          )}
        >
          {item.label}
          <span className={cn("mx-auto mt-0.5 block h-px w-4 bg-blue-400 transition-opacity", isActive(path, item.href) ? "opacity-100" : "opacity-0")} />
        </Link>
      ))}
    </nav>
  );
}

/** Menu button and full-width panel for phones and tablets. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(64);
  const btn = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={btn}
        onClick={() => {
          // the panel starts right under the sticky header, wherever it currently sits
          const header = btn.current?.closest("header");
          if (header) setTop(header.getBoundingClientRect().bottom);
          setOpen((o) => !o);
        }}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-full border border-line text-bone"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && createPortal(
        <div style={{ top }} className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-line bg-ink-950/98 px-5 pb-10 pt-4 backdrop-blur-xl animate-fade-up">
          <nav className="flex flex-col">
            {siteNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn("border-b border-line py-4 font-display text-3xl font-bold uppercase tracking-tight", isActive(path, item.href) ? "text-blue-400" : "text-bone")}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link href="/free-trial" className={buttonClasses({ size: "lg" })}>Book a free trial</Link>
            <Link href="/join" className={buttonClasses({ size: "lg", variant: "outline" })}>Join online</Link>
            <Link href="/app" className={buttonClasses({ size: "lg", variant: "ghost", className: "sm:col-span-2" })}>Member login</Link>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
