import { ArrowRight } from "lucide-react";
import { ButtonLink, Card } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { gym } from "@/data/gym";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { DemoTag } from "@/components/shared/DemoTag";

/**
 * Website home: FOUNDATION PREVIEW.
 * Only the hero, photo strip and amenities are built to show the visual direction.
 * Photos are illustrative stock images (public/images), labelled as such.
 * The full section list is in docs/PAGE-STRUCTURE.md.
 */
export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink-950">
        {/* Full-bleed illustrative photo, faded into the page on the left */}
        <DemoPhoto
          src="/images/hero-deadlift.jpg"
          alt="Athlete preparing a barbell deadlift"
          label="Not T40's facility"
          overlay={false}
          priority
          labelPosition="top-right"
          className="absolute inset-0 rounded-none border-0 md:left-[42%]"
          imgClassName="object-[60%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/10 md:via-ink-950/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />
        <div className="led-line absolute inset-x-0 top-24 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-40">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-eyebrow mb-6">{gym.address.area} · {gym.address.city}</p>
            <h1 className="text-display text-6xl md:text-8xl">
              Accentuate <br />
              your <span className="text-blue-400 text-glow">uniqueness</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-steel-200">{gym.motto} Open gym, signature classes and expert coaching under one roof.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/free-trial" size="lg" icon={<ArrowRight className="size-4" />}>Book a free trial</ButtonLink>
              <ButtonLink href="/join" size="lg" variant="outline">Join online</ButtonLink>
            </div>
          </div>
        </div>
        <div className="relative mx-auto grid max-w-7xl grid-cols-2 border-t border-line bg-ink-950/60 backdrop-blur md:grid-cols-4">
          {gym.stats.map((s) => (
            <div key={s.label} className="border-line px-5 py-8 md:px-8 [&:not(:last-child)]:border-r">
              <div className="flex items-center gap-2 font-display text-4xl font-bold">{s.value}{s.demo && <DemoTag />}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-steel-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 pt-24 md:grid-cols-4 md:px-8">
        <DemoPhoto src="/images/facility-hall.jpg" alt="Industrial training hall with racks and benches" className="aspect-[3/4]" />
        <DemoPhoto src="/images/class-ropes.jpg" alt="Battle rope conditioning" className="aspect-[3/4] md:translate-y-8" />
        <DemoPhoto src="/images/facility-cardio.jpg" alt="Row of treadmills in a cardio zone" className="aspect-[3/4]" />
        <DemoPhoto src="/images/strength-back.jpg" alt="Athlete doing pull-ups" className="aspect-[3/4] md:translate-y-8" />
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
              <h3 className="mt-5 flex items-center gap-2 font-display text-2xl font-bold uppercase">{a.title}{a.demo && <DemoTag />}</h3>
              <p className="mt-2 text-sm text-steel-300">{a.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
