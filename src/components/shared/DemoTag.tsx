import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Marks business information that T40 has NOT confirmed yet (prices, hours,
 * phone, invented coaches...). Every placeholder shown to the client must
 * carry this tag, so nobody mistakes it for real data.
 */
export function DemoTag({ className, label = "Demo data" }: { className?: string; label?: string }) {
  return (
    <span
      title="Placeholder information, to be confirmed by T40"
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-amber-400/50 bg-amber-400/10 px-1.5 py-0.5 align-middle text-[0.6rem] font-semibold uppercase tracking-wider text-amber-400",
        className,
      )}
    >
      <FlaskConical className="size-3" />
      {label}
    </span>
  );
}

/** Thin strip explaining the tag. Shown at the top of the website and dashboard. */
export function DemoNotice({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2 bg-amber-400/10 px-4 py-1.5 text-center text-[0.7rem] text-amber-400", className)}>
      <FlaskConical className="size-3.5 shrink-0" />
      <span>
        Demo preview. Items marked <strong>DEMO DATA</strong> are placeholders until confirmed by T40. Photos are illustrative and do not show T40&apos;s facility.
      </span>
    </div>
  );
}
