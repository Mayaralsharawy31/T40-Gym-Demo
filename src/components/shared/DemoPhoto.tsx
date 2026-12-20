import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Photo slot for the demo.
 *
 * - With `src`: shows an illustrative stock photo from /public/images with an
 *   "Illustrative photo" label, so nobody mistakes it for T40's own facility.
 * - Without `src`: on-brand placeholder (charcoal, LED line, blue glow).
 *
 * When T40 sends official photos, pass `official` to drop the label.
 */
export function DemoPhoto({
  src,
  alt = "",
  label,
  official = false,
  priority = false,
  sizes = "(max-width: 768px) 50vw, 25vw",
  tone = "blue",
  overlay = true,
  labelPosition = "top-left",
  className,
  imgClassName,
  children,
}: {
  src?: string;
  alt?: string;
  label?: string; // what the photo shows, e.g. "Strength floor"
  official?: boolean;
  priority?: boolean; // load immediately (hero images)
  sizes?: string; // rendered width hint for responsive image sizes
  tone?: "blue" | "warm" | "steel";
  overlay?: boolean; // darken the photo so it sits in the dark UI
  labelPosition?: "top-left" | "top-right" | "bottom-right";
  className?: string;
  imgClassName?: string;
  children?: React.ReactNode;
}) {
  const glow = {
    blue: "radial-gradient(70% 60% at 70% 20%, rgb(47 107 255 / 0.35), transparent 70%)",
    warm: "radial-gradient(70% 60% at 30% 20%, rgb(242 182 107 / 0.22), transparent 70%)",
    steel: "radial-gradient(70% 60% at 50% 0%, rgb(201 204 210 / 0.14), transparent 70%)",
  }[tone];
  const pos = { "top-left": "left-3 top-3", "top-right": "right-3 top-3", "bottom-right": "bottom-3 right-3" }[labelPosition];

  return (
    <div className={cn("relative overflow-hidden rounded-card border border-line bg-ink-800", className)}>
      {src ? (
        <>
          {/* next/image serves a resized WebP/AVIF for the slot size: much lighter than the original JPG */}
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            preload={priority}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            className={cn("object-cover", imgClassName)}
          />
          {overlay && <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />}
        </>
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: `${glow}, linear-gradient(160deg, #1e2025 0%, #0a0a0c 100%)` }} />
          <div className="led-line absolute inset-x-[12%] top-[14%] opacity-70" />
        </>
      )}
      {!official && (
        <div
          title="Stock photo used for the demo. Not T40's facility."
          className={cn("absolute z-10 flex items-center gap-1 rounded bg-black/40 px-1.5 py-0.5 text-[0.6rem] font-medium tracking-wide text-white/75 backdrop-blur-sm", pos)}
        >
          <ImageIcon className="size-2.5" />
          {src ? "Illustrative photo" : "Photo coming soon"}
          {label ? ` · ${label}` : ""}
        </div>
      )}
      {children && <div className="relative h-full">{children}</div>}
    </div>
  );
}
