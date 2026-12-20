import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { DemoTag } from "@/components/shared/DemoTag";
import { PageIntro } from "@/components/site/PageIntro";
import { gym } from "@/data/gym";
import { whatsappLink } from "@/lib/schedule";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

const FAQ = [
  ["Where do I park?", "Street parking is available around the gym. Ask reception for the nearest spots."],
  ["Do I need to book classes?", "Yes, spots are limited. Members book in the app, new visitors can book a free first class on the Classes page."],
  ["Is there a women-only area or time?", "Sample answer: T40 can describe its women's training options here once confirmed."],
  ["Can I bring a guest?", "Guests are welcome with a day pass or a free trial booking."],
  ["What should I bring?", "Comfortable clothes, clean training shoes, a towel and water. Lockers are available."],
];

const address = `${gym.address.line1}, ${gym.address.line2}, ${gym.address.area}, ${gym.address.city}`;

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title={<>Come <span className="text-blue-400">say hi</span></>} lead="Visit us in Kafr Abdou, message us on WhatsApp or send a question below." />

      <section className="led-divider bg-ink-900">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-[1fr_1.15fr]">
          <div className="space-y-10">
            <div>
              <p className="text-eyebrow flex items-center gap-2"><MapPin className="size-4 text-blue-400" />Address</p>
              <p className="mt-3 text-lg leading-relaxed">{gym.address.line1}<br />{gym.address.line2}<br />{gym.address.area}, {gym.address.city}</p>
              <a href={gym.mapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300">
                <Navigation className="size-4" /> Get directions
              </a>
            </div>
            <div>
              <p className="text-eyebrow flex items-center gap-2"><Clock className="size-4 text-blue-400" />Opening hours<DemoTag /></p>
              <dl className="mt-3 max-w-sm divide-y divide-line border-y border-line">
                {gym.hours.map((h) => (
                  <div key={h.days} className="flex justify-between py-3"><dt className="text-steel-300">{h.days}</dt><dd>{h.open} – {h.close}</dd></div>
                ))}
              </dl>
            </div>
            <div>
              <p className="text-eyebrow">Get in touch<DemoTag label="Sample numbers" /></p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={whatsappLink(gym.whatsapp, "Hi T40, I'd like to know more about memberships.")} target="_blank" rel="noreferrer" className={buttonClasses({ className: "bg-[#1fa855] hover:bg-[#1b9a4d]" })}>
                  <MessageCircle className="size-4" /> WhatsApp us
                </a>
                <a href={`tel:${gym.phone.replace(/\s/g, "")}`} className={buttonClasses({ variant: "outline" })}><Phone className="size-4" /> {gym.phone}</a>
                <a href={`mailto:${gym.email}`} className={buttonClasses({ variant: "ghost" })}><Mail className="size-4" /> {gym.email}</a>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-card border border-line bg-ink-800">
            <iframe
              title="T40 location on Google Maps"
              src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full grayscale-[60%] invert-[0.9] hue-rotate-180 lg:h-full lg:min-h-[28rem]"
            />
          </div>
        </div>
      </section>

      <section className="led-divider bg-ink-900">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-display text-4xl md:text-5xl">Send a message</h2>
            <p className="mt-3 text-steel-300">We usually reply within a few hours during opening times.</p>
            <ContactForm />
          </div>
          <div>
            <h2 className="text-display text-4xl md:text-5xl">FAQs</h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {q}
                    <span className="text-xl leading-none text-blue-400 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-steel-300">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
