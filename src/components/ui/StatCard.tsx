import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

export function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  hint,
  className,
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  delta?: number; // percent change
  hint?: string;
  className?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-steel-300">{label}</span>
        {Icon && (
          <span className="grid size-9 place-items-center rounded-xl bg-blue-500/10 text-blue-400">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <div className="mt-3 font-display text-4xl font-bold tracking-tight">{value}</div>
      {(delta !== undefined || hint) && (
        <div className="mt-2 flex items-center gap-2 text-xs">
          {delta !== undefined && (
            <span className={cn("inline-flex items-center gap-1 font-semibold", up ? "text-success" : "text-danger")}>
              {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
              {Math.abs(delta)}%
            </span>
          )}
          {hint && <span className="text-steel-400">{hint}</span>}
        </div>
      )}
    </Card>
  );
}
