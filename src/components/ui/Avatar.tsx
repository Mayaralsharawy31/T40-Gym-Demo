import { cn } from "@/lib/utils";

const sizes = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-base", xl: "size-20 text-xl" };
const accents = {
  blue: "bg-blue-500/20 text-blue-300 ring-blue-500/40",
  steel: "bg-ink-500 text-steel-200 ring-line-strong",
  white: "bg-bone text-ink-900 ring-white/40",
};

/** Initials avatar. Real photos can be dropped in later via the `src` prop. */
export function Avatar({
  initials,
  src,
  size = "md",
  accent = "steel",
  className,
}: {
  initials: string;
  src?: string;
  size?: keyof typeof sizes;
  accent?: keyof typeof accents;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold ring-1", sizes[size], accents[accent], className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}
