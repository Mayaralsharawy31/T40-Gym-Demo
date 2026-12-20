import { ArrowRight, Play } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink, Card } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { gym } from "@/data/gym";

/**
 * Website home: FOUNDATION PREVIEW.
 * Only the hero and amenities are built to show the visual direction.
 * The full section list is in docs/PAGE-STRUCTURE.md.
 */
export default function HomePage() {
  return (
    <>
      <section className="bg-industrial relative overflow-hidden">
        <div className="led-line absolute inset-x-0 top-24 opacity-40" />
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[1.2fr_1fr] md:px-8 md:py-32">
          <div className="animate-fade-up">
            <p className="text-eyebrow mb-6">{gym.address.area} · {gym.address.city}</p>
            <h1 className="text-display text-6xl md:text-8xl">
              Accentuate <br />
              your <span className="text-blue-400 text-glow">uniqueness</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-steel-300">{gym.motto} Open gym, signature classes and expert coaching under one roof.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/#trial" size="lg" icon={<ArrowRight className="size-4" />}>Book a free trial</ButtonLink>
              <ButtonLink href="/membership" size="lg" variant="outline">View memberships</ButtonLink>
            </div>
          </div>
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-card border border-line bg-ink-800 md:block">
            {/* Placeholder for gym photography / video from Instagram */}
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#1e2025,#0a0a0c)]" />
            <div className="absolute inset-x-8 top-10 led-line" />
            <div className="absolute inset-0 grid place-items-center">
              <Logo size="xl" glow />
            </div>
            <div className="absolute bottom-6 left-6 flex items-center gap-3 rounded-full bg-black/50 px-4 py-2 text-sm backdrop-blur">
              <Play className="size-4 fill-blue-400 text-blue-400" /> Tour the arena
            </div>
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl grid-cols-2 border-t border-line md:grid-cols-4">
          {gym.stats.map((s) => (
            <div key={s.label} className="border-line px-5 py-8 md:px-8 [&:not(:last-child)]:border-r">
              <div className="font-display text-4xl font-bold">{s.value}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-steel-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <p className="text-eyebrow mb-4">What&apos;s inside</p>
        <h2 className="text-display text-4xl md:text-6xl">Built for every goal</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gym.amenities.map((a) => (
            <Card key={a.id} interactive className="p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-blue-500/10 text-blue-400">
                <Icon name={a.icon} className="size-5" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold uppercase">{a.title}</h3>
              <p className="mt-2 text-sm text-steel-300">{a.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
