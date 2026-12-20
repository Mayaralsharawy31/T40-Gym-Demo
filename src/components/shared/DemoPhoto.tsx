import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Temporary photo slot. Renders an on-brand placeholder (charcoal, LED line,
 * blue glow) with a "Temporary photo" label. When T40 sends real photos,
 * put them in /public/photos and pass `src`; the label disappears.
 */
export function DemoPhoto({
  src,
  alt = "",
  label,
  tone = "blue",
  className,
  children,
}: {
  src?: string;
  alt?: string;
  label?: string; // what the real photo should show, e.g. "Strength floor"
  tone?: "blue" | "warm" | "steel";
  className?: string;
  children?: React.ReactNode;
}) {
  const glow = {
    blue: "radial-gradient(70% 60% at 70% 20%, rgb(47 107 255 / 0.35), transparent 70%)",
    warm: "radial-gradient(70% 60% at 30% 20%, rgb(242 182 107 / 0.22), transparent 70%)",
    steel: "radial-gradient(70% 60% at 50% 0%, rgb(201 204 210 / 0.14), transparent 70%)",
  }[tone];

  return (
    <div className={cn("relative overflow-hidden rounded-card border border-line bg-ink-800", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" />
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: `${glow}, linear-gradient(160deg, #1e2025 0%, #0a0a0c 100%)` }} />
          <div className="led-line absolute inset-x-[12%] top-[14%] opacity-70" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(115deg,#fff_0_1px,transparent_1px_14px)]" />
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-wider text-steel-200 backdrop-blur">
            <ImageIcon className="size-3" /> Temporary photo{label ? ` · ${label}` : ""}
          </div>
        </>
      )}
      {children && <div className="relative h-full">{children}</div>}
    </div>
  );
}
