import { cn } from "@/lib/utils";

/**
 * T40 wordmark, typeset as a stand-in for the client's real logo file.
 * When the official SVG is available, drop it in /public/brand and render it here.
 */
export function Logo({
  size = "md",
  withTagline = false,
  glow = false,
  className,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  withTagline?: boolean;
  glow?: boolean;
  className?: string;
}) {
  const text = { sm: "text-2xl", md: "text-3xl", lg: "text-5xl", xl: "text-8xl md:text-9xl" }[size];
  return (
    <span className={cn("inline-flex flex-col items-start leading-none", className)}>
      <span className={cn("font-display font-bold tracking-[-0.09em] text-bone", text, glow && "text-blue-300 text-glow")}>
        T40
      </span>
      {withTagline && (
        <span className="mt-1 whitespace-nowrap text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-steel-300">Gym & Fitness Arena</span>
      )}
    </span>
  );
}
