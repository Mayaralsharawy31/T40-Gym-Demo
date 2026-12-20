import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Eyebrow + big condensed headline + optional lead text. Used on the website. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  action,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", align === "center" && "items-center text-center md:flex-col md:items-center", className)}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <div className={cn("mb-4 flex items-center gap-3", align === "center" && "justify-center")}>
            <span className="h-px w-8 bg-blue-500" />
            <span className="text-eyebrow">{eyebrow}</span>
          </div>
        )}
        <h2 className="text-display text-4xl md:text-6xl">{title}</h2>
        {lead && <p className="mt-4 text-base text-steel-300 md:text-lg">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
