import type { ReactNode } from "react";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { cn } from "@/lib/utils";

/** Compact header for website subpages: eyebrow, condensed title, one lead line, optional photo. */
export function PageIntro({
  eyebrow,
  title,
  lead,
  photo,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  photo?: { src: string; alt: string };
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-ink-950">
      {photo && (
        <>
          <DemoPhoto
            src={photo.src}
            alt={photo.alt}
            overlay={false}
            priority
            labelPosition="top-right"
            sizes="(max-width: 768px) 100vw, 55vw"
            className="absolute inset-0 rounded-none border-0 md:left-[45%]"
            imgClassName="object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/30 md:via-ink-950/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
        </>
      )}
      <div className={cn("relative mx-auto max-w-7xl px-5 md:px-8", photo ? "py-20 md:py-28" : "py-16 md:py-20")}>
        <div className="max-w-2xl animate-fade-up">
          <p className="text-eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />{eyebrow}</p>
          <h1 className="text-display text-5xl md:text-7xl">{title}</h1>
          {lead && <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel-200">{lead}</p>}
          {children}
        </div>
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
