"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dark dialog used by the website and the dashboard. Closes on Escape or backdrop click. */
export function Modal({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className={cn("relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-card border border-line bg-ink-800 p-6 shadow-2xl animate-fade-up sm:rounded-card md:p-7", className)}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-steel-300 hover:bg-white/5 hover:text-bone"><X className="size-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
