import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { SmartLink } from "@/components/shared/SmartLink";
import { gym } from "@/data/gym";

/**
 * Website home: FOUNDATION PREVIEW.
 * Built so far: hero, photo strip and "What's inside". The full section list is
 * in docs/PAGE-STRUCTURE.md. Photos are illustrative stock images (public/images).
 */
export default function HomePage() {
  return (
    <>
      {/* HERO: cinematic full-bleed photo, faded into the dark page on the left */}
      <section className="relative overflow-hidden bg-ink-950">
        <DemoPhoto
          src="/images/hero-deadlift.jpg"
          alt="Athlete preparing a barbell deadlift"
          label="Not T40's facility"
          overlay={false}
          priority
          labelPosition="top-right"
          className="absolute inset-0 rounded-none border-0 md:left-[42%]"
          imgClassName="object-[60%_center] brightness-[1.35]"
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
              <SmartLink href="/free-trial" className={buttonClasses({ size: "lg" })}>
                Book a free trial <ArrowRight className="size-4" />
              </SmartLink>
              <SmartLink href="/join" className={buttonClasses({ size: "lg", variant: "outline" })}>
                Join online
              </SmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* PHOTO STRIP */}
      <section className="bg-ink-800 pb-28 pt-24">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 md:grid-cols-4 md:px-8">
          <DemoPhoto src="/images/class-ropes.jpg" alt="Battle rope conditioning" className="aspect-[3/4]" />
          <DemoPhoto src="/images/facility-cardio.jpg" alt="Row of treadmills in a cardio zone" className="aspect-[3/4] md:translate-y-10" />
          <DemoPhoto src="/images/strength-back.jpg" alt="Athlete doing pull-ups" className="aspect-[3/4]" />
          <DemoPhoto src="/images/facility-dumbbells.jpg" alt="Dumbbell rack on the training floor" className="aspect-[3/4] md:translate-y-10" />
        </div>
      </section>

      {/* WHAT'S INSIDE */}
      <section className="bg-ink-900">
        <div className="mx-auto max-w-7xl px-5 py-28 md:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />What&apos;s inside</p>
              <h2 className="text-display text-5xl md:text-7xl">Built for every goal</h2>
            </div>
            <p className="max-w-md leading-relaxed text-steel-300">From open gym to coached classes and nutrition support, everything you need to train with purpose.</p>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gym.amenities.map((a) => (
              <Card key={a.id} interactive className="bg-ink-800 p-7">
                <span className="grid size-12 place-items-center rounded-xl bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/25">
                  <Icon name={a.icon} className="size-5" />
                </span>
                <h3 className="mt-6 font-display text-2xl font-bold uppercase tracking-tight">{a.title}</h3>
                <p className="mt-2 leading-relaxed text-steel-300">{a.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
