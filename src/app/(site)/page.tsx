import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { SmartLink } from "@/components/shared/SmartLink";
import { DemoTag } from "@/components/shared/DemoTag";
import { HomeOffers, HomePlans } from "@/components/site/HomeSections";
import { classes, gym, trainers } from "@/data/gym";
import { scheduleFor } from "@/lib/schedule";

const signature = [
  { id: "cls-hybridx", title: ["Hybrid", "X"], coaches: "Coach Adam & Coach Lina" },
  { id: "cls-pilates", title: ["Sculpt", "Pilates"], coaches: "Coach Lina" },
];

const team = trainers.filter((t) => t.photo).slice(0, 4);

/**
 * Website home: hero, signature classes, services & facilities, coaches,
 * membership previews, offers & partners and a closing call to action.
 * Photos are illustrative stock images (public/images).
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
          sizes="(max-width: 768px) 100vw, 60vw"
          className="absolute inset-0 rounded-none border-0 md:left-[42%]"
          imgClassName="object-[60%_center] brightness-[1.35]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/10 md:via-ink-950/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />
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

      {/* SIGNATURE CLASSES: poster-style cards, like T40's class posts */}
      <section className="led-divider bg-ink-800">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-28">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />Signature classes</p>
              <h2 className="text-display text-5xl md:text-7xl">Train the T40 way</h2>
            </div>
            <SmartLink href="/classes" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300">
              Full timetable <ArrowRight className="size-4" />
            </SmartLink>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {signature.map((sig) => {
              const cls = classes.find((c) => c.id === sig.id)!;
              const sched = scheduleFor(sig.id);
              return (
                <SmartLink key={sig.id} href="/classes" className="led-hover group block overflow-hidden rounded-card">
                  <DemoPhoto
                    src={cls.image}
                    alt={cls.name}
                    labelPosition="top-right"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="aspect-[4/5] sm:aspect-[16/12]"
                    imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/5" />
                    <div className="relative flex h-full flex-col justify-end p-6 md:p-8">
                      <p className="text-eyebrow text-steel-200">{cls.durationMin} min · {cls.intensity} intensity</p>
                      <h3 className="mt-2 font-display text-6xl font-extrabold uppercase italic leading-[0.85] tracking-tight md:text-7xl">
                        {sig.title[0]} <span className="text-blue-400">{sig.title[1]}</span>
                      </h3>
                      <p className="mt-3 max-w-sm text-sm leading-relaxed text-steel-200">{cls.description}</p>
                      {/* angled schedule strip, like the poster's date bar */}
                      <div className="mt-5 inline-flex -skew-x-12 self-start bg-bone px-4 py-2 text-ink-900">
                        <span className="skew-x-12 text-xs font-bold uppercase tracking-wider">
                          {sched.single ? `${sched.days}  |  ${sched.time}` : sched.time}
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-steel-300">With {sig.coaches}</p>
                    </div>
                  </DemoPhoto>
                </SmartLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHAT'S INSIDE: on a subtle stone texture, like the marble logo wall */}
      <section className="led-divider bg-stone">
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
              <Card key={a.id} interactive className="led-hover bg-ink-800/80 p-7 hover:border-blue-400/28">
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

      {/* MEET THE TEAM */}
      <section className="led-divider bg-ink-800">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-28">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-blue-500" />Meet the team<DemoTag label="Sample coaches" className="ml-0 normal-case tracking-normal" /></p>
              <h2 className="text-display text-5xl md:text-7xl">Behind every transformation</h2>
            </div>
            <SmartLink href="/trainers" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300">
              All coaches <ArrowRight className="size-4" />
            </SmartLink>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {team.map((t) => (
              <SmartLink key={t.id} href="/trainers" className="group block">
                <DemoPhoto
                  src={t.photo}
                  alt={t.name}
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="aspect-[3/4] transition-[box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-blue-400/28 group-hover:shadow-[0_0_34px_-8px_rgb(47_107_255/0.36)]"
                  imgClassName="grayscale transition duration-500 group-hover:grayscale-0"
                >
                  {/* short bio slides up on hover (desktop); hidden on touch screens to keep it clean */}
                  <div className="absolute inset-x-0 bottom-0 hidden translate-y-2 bg-gradient-to-t from-ink-950 via-ink-950/85 to-transparent p-4 pt-10 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block">
                    <p className="text-sm leading-snug text-steel-200">{t.bio}</p>
                  </div>
                </DemoPhoto>
                <p className="mt-4 font-display text-2xl font-bold uppercase tracking-tight">{t.name}</p>
                <p className="text-sm text-steel-300">{t.role}</p>
              </SmartLink>
            ))}
          </div>
        </div>
      </section>

      <HomePlans />
      <HomeOffers />

      {/* CLOSING CTA */}
      <section className="led-divider relative overflow-hidden bg-ink-950">
        <DemoPhoto
          src="/images/strength-back.jpg"
          alt="Athlete training"
          overlay={false}
          labelPosition="top-right"
          sizes="100vw"
          className="absolute inset-0 rounded-none border-0"
          imgClassName="object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/40" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
          <h2 className="text-display max-w-3xl text-5xl md:text-7xl">Your first session is <span className="text-blue-400 text-glow">on us</span></h2>
          <p className="mt-5 max-w-lg text-lg text-steel-200">Come see the space, meet a coach and train with us. No commitment.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <SmartLink href="/free-trial" className={buttonClasses({ size: "lg" })}>Book a free trial <ArrowRight className="size-4" /></SmartLink>
            <SmartLink href="/contact" className={buttonClasses({ size: "lg", variant: "outline" })}>Visit us</SmartLink>
          </div>
        </div>
      </section>
    </>
  );
}
