import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "blue" | "success" | "warning" | "danger" | "amber";

const tones: Record<Tone, string> = {
  neutral: "bg-white/5 text-steel-200 border-line",
  blue: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  success: "bg-success/15 text-success border-success/30",
  warning: "bg-warning/15 text-warning border-warning/30",
  danger: "bg-danger/15 text-danger border-danger/30",
  amber: "bg-amber-400/15 text-amber-400 border-amber-400/30",
};

export function Badge({ tone = "neutral", dot, className, children, ...props }: ComponentProps<"span"> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}
      {...props}
    >
      {dot && <span className="size-1.5 animate-pulse-dot rounded-full bg-current" />}
      {children}
    </span>
  );
}

/** Maps a domain status to a badge tone, so every interface colors statuses the same way. */
export const statusTone: Record<string, Tone> = {
  active: "success",
  frozen: "blue",
  expired: "danger",
  pending: "warning",
  booked: "blue",
  attended: "success",
  cancelled: "neutral",
  "no-show": "danger",
  new: "blue",
  contacted: "amber",
  "trial-booked": "warning",
  converted: "success",
  lost: "neutral",
  paid: "success",
  refunded: "neutral",
};
