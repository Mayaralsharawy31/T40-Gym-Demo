import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { DemoTag } from "@/components/shared/DemoTag";
import { PageIntro } from "@/components/site/PageIntro";
import { gym } from "@/data/gym";

export const metadata: Metadata = { title: "About" };

const VALUES = [
  ["Premium quality", "Modern machines, free weights and studios looked after every day."],
  ["Close community", "Coaches who know your name and members who push each other."],
  ["Unmatched experience", "From your first trial to your hundredth session, every detail is considered."],
];

const GALLERY = [
  { src: "/images/facility-hall.jpg", alt: "Main training floor", label: "Training floor", span: "col-span-2 md:row-span-2" },
  { src: "/images/facility-rack.jpg", alt: "Squat racks", label: "Strength zone" },
  { src: "/images/facility-dumbbells.jpg", alt: "Dumbbell rack", label: "Free weights" },
  { src: "/images/facility-cardio.jpg", alt: "Cardio machines", label: "Cardio deck" },
  { src: "/images/class-functional.jpg", alt: "Functional training area", label: "Studio" },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro
        eyebrow="About T40"
        title={<>More than <span className="text-blue-400">a gym</span></>}
        lead={`${gym.name} is a premium training space in ${gym.address.area}, Alexandria, built around great equipment, expert coaching and a close community.`}
        photo={{ src: "/images/facility-hall.jpg", alt: "Gym training floor" }}
      />

      {/* Values */}
      <section className="led-divider bg-ink-900">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-3 md:px-8 md:py-20">
          {VALUES.map(([t, d], i) => (
            <div key={t}>
              <p className="font-display text-5xl font-bold text-blue-400/80">0{i + 1}</p>
              <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight">{t}</h2>
              <p className="mt-2 leading-relaxed text-steel-300">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Facilities */}
      <section className="led-divider bg-ink-800">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-display text-4xl md:text-6xl">Facilities & equipment</h2>
            <p className="max-w-md text-sm text-steel-400">Illustrative photos. They will be replaced with T40&apos;s own photography.</p>
          </div>
          <div className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4 md:gap-4">
            {GALLERY.map((g) => (
              <DemoPhoto key={g.src} src={g.src} alt={g.alt} sizes="(max-width: 768px) 50vw, 25vw" className={`h-full ${g.span ?? ""}`}>
                <span className="absolute bottom-3 left-3 rounded-full bg-ink-950/70 px-3 py-1 text-xs font-medium backdrop-blur">{g.label}</span>
              </DemoPhoto>
            ))}
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-3 text-sm text-steel-300 sm:grid-cols-2 lg:grid-cols-3">
            {gym.amenities.map((a) => (
              <li key={a.id} className="border-b border-line pb-3"><span className="block font-semibold text-bone">{a.title}</span><span className="mt-0.5 block text-steel-400">{a.description}</span></li>
            ))}
          </ul>
        </div>
      </section>

      {/* Community */}
      <section className="led-divider bg-ink-900">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2 lg:items-center">
          <DemoPhoto src="/images/member-lift.jpg" alt="Member training with a coach" sizes="(max-width: 1024px) 100vw, 50vw" className="aspect-[4/3]" />
          <div>
            <h2 className="text-display text-4xl md:text-6xl">The T40 experience</h2>
            <p className="mt-5 leading-relaxed text-steel-300">
              Every new member starts with a coach-led introduction and a body assessment. From there you can train on your own, join signature classes like Hybrid X and Sculpt Pilates, or work one-to-one with a coach. The member app keeps your bookings, check-ins and progress in one place.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-8">
              {gym.stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-sm text-steel-400">{s.label}{s.demo && <DemoTag />}</dt>
                  <dd className="mt-1 font-display text-4xl font-bold">{s.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/free-trial" className={buttonClasses({})}>Book a free trial</Link>
              <Link href="/trainers" className={buttonClasses({ variant: "outline" })}>Meet the coaches</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
