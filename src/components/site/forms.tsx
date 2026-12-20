"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";

/** Egyptian mobile numbers: 01xxxxxxxxx, optionally with +20. Kept loose for the demo. */
export const isPhone = (v: string) => /^(\+?20)?0?1\d{9}$/.test(v.replace(/[\s-]/g, ""));
export const isEmail = (v: string) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <span className="text-xs text-danger">{children}</span>;
}

/** Confirmation shown after a website form is sent. */
export function Confirmation({
  title,
  children,
  reference,
  actions,
}: {
  title: string;
  children: ReactNode;
  reference?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="animate-fade-up text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/40">
        <Check className="size-6" />
      </span>
      <h3 className="mt-5 font-display text-3xl font-bold uppercase tracking-tight">{title}</h3>
      <div className="mx-auto mt-3 max-w-md leading-relaxed text-steel-300">{children}</div>
      {reference && <p className="mt-4 text-xs uppercase tracking-wider text-steel-400">Reference <span className="font-semibold text-bone">{reference}</span></p>}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {actions ?? <Link href="/" className={buttonClasses({ variant: "outline" })}>Back to home</Link>}
      </div>
    </div>
  );
}

/** Short human-friendly reference from a store id, e.g. "T40-7KQ2". */
export const refFrom = (id: string) => `T40-${id.slice(-4).toUpperCase()}`;
