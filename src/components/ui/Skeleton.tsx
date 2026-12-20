import { cn } from "@/lib/utils";

/** Shown while the demo state loads from localStorage on first paint. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-white/5", className)} />;
}
