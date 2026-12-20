"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Minimal toast system. Call toast("Saved") from anywhere on the client;
 * <Toaster /> (mounted once in the root layout) shows it for a few seconds.
 */

type Toast = { id: number; message: string; tone: "info" | "success" };
const EVENT = "t40:toast";

export function toast(message: string, tone: Toast["tone"] = "success") {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, tone } }));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const { message, tone } = (e as CustomEvent).detail;
      const id = Date.now() + Math.random();
      setItems((list) => [...list, { id, message, tone }]);
      setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3200);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
      {items.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg animate-fade-up",
            "border-white/10 bg-[#1e2025] text-[#f4f4f2]",
          )}
        >
          {t.tone === "success" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2fbf71]" /> : <Info className="mt-0.5 size-4 shrink-0 text-[#6f9dff]" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
