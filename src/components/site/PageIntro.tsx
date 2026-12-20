import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Compact title for internal website pages: eyebrow, title and one short line.
 * Only the homepage has a cinematic hero; here the page's main content follows
 * straight away in the same layout (see `.page-intro + section` in globals.css).
 */
export function PageIntro({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-intro bg-ink-900">
      <div className="mx-auto max-w-7xl px-5 pt-10 md:px-8 md:pt-14">
        <p className="text-eyebrow mb-3 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />{eyebrow}</p>
        <h1 className="text-display text-4xl md:text-6xl">{title}</h1>
        {lead && <p className="mt-3 max-w-2xl leading-relaxed text-steel-300 md:text-lg">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

/** Standard website section wrapper with the LED divider on top. */
export function SiteSection({ className, inner, children, id }: { className?: string; inner?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("led-divider bg-ink-900", className)}>
      <div className={cn("mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24", inner)}>{children}</div>
    </section>
  );
}
