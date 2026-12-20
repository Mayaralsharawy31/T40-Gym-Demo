import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Subtle inline label for business details T40 has not confirmed yet
 * (phone, hours...). Use sparingly: the DemoNotice disclaimer covers the
 * screen as a whole; this marks individual facts people might act on.
 */
export function DemoTag({ className, label = "Sample" }: { className?: string; label?: string }) {
  return (
    <span
      title="Sample information, to be confirmed by T40"
      className={cn("ml-1.5 inline-block align-middle text-[0.65rem] font-medium uppercase tracking-wider text-steel-400", className)}
    >
      ({label})
    </span>
  );
}

/** One-line disclaimer shown once per interface. Subtle, but always visible. */
export function DemoNotice({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2 border-b border-line px-4 py-1.5 text-center text-[0.7rem] text-steel-300", className)}>
      <Info className="size-3.5 shrink-0 text-blue-400" />
      <span>
        Demo preview: prices, schedules, staff and member records are sample data. Photos are illustrative and do not show T40&apos;s facility.
      </span>
    </div>
  );
}
