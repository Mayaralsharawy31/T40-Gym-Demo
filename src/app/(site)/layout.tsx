import Link from "next/link";
import { AtSign, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui";
import { siteNav } from "@/config/navigation";
import { gym } from "@/data/gym";
import { DemoNotice, DemoTag } from "@/components/shared/DemoTag";

/** Public website shell: sticky header + footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <DemoNotice />
      <header className="sticky top-0 z-40 border-b border-line bg-ink-900/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
          <Link href="/" aria-label="T40 home">
            <Logo size="sm" withTagline />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {siteNav.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-full px-4 py-2 text-sm text-steel-300 transition-colors hover:text-bone">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ButtonLink href="/app" variant="ghost" size="sm" className="hidden sm:inline-flex">
              Member login
            </ButtonLink>
            <ButtonLink href="/#trial" size="sm">
              Free trial
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-line bg-ink-950">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
          <div>
            <Logo size="lg" withTagline />
            <p className="mt-5 max-w-xs text-sm text-steel-300">{gym.motto}</p>
          </div>
          <div className="space-y-3 text-sm text-steel-300">
            <p className="text-eyebrow">Visit</p>
            <p className="flex gap-2"><MapPin className="size-4 shrink-0 text-blue-400" />{gym.address.line1}, {gym.address.line2}, {gym.address.area}, {gym.address.city}</p>
            <p className="flex items-center gap-2"><Phone className="size-4 shrink-0 text-blue-400" />{gym.phone}<DemoTag /></p>
            <a href={gym.instagram} target="_blank" rel="noreferrer" className="flex gap-2 hover:text-bone"><AtSign className="size-4 shrink-0 text-blue-400" />@t40_gym</a>
          </div>
          <div className="space-y-3 text-sm text-steel-300">
            <p className="text-eyebrow flex items-center gap-2">Hours <DemoTag /></p>
            {gym.hours.map((h) => (
              <p key={h.days} className="flex justify-between border-b border-line pb-2"><span>{h.days}</span><span className="text-bone">{h.open} – {h.close}</span></p>
            ))}
          </div>
        </div>
        <div className="border-t border-line py-5 text-center text-xs text-steel-400">© {new Date().getFullYear()} {gym.name} · Demo build</div>
      </footer>
    </div>
  );
}
