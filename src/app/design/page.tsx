import type { Metadata } from "next";
import { ArrowRight, Dumbbell, Plus, Users } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { DemoNotice, DemoTag } from "@/components/shared/DemoTag";
import { DemoPhoto } from "@/components/shared/DemoPhoto";
import { Avatar, Badge, Button, Card, CardBody, CardHeader, CardTitle, Field, Input, SectionHeading, Select, StatCard } from "@/components/ui";

export const metadata: Metadata = { title: "Design system" };

const neutrals = [
  ["ink-950", "#050506"], ["ink-900", "#0a0a0c"], ["ink-800", "#111215"], ["ink-700", "#17181c"], ["ink-600", "#1e2025"],
  ["ink-500", "#2a2c32"], ["steel-400", "#6b6f78"], ["steel-300", "#9a9ea7"], ["steel-200", "#c9ccd2"], ["bone", "#f4f4f2"],
];
const accents = [["blue-300", "#a9c8ff"], ["blue-400", "#6f9dff"], ["blue-500", "#2f6bff"], ["blue-600", "#1f52e0"], ["blue-700", "#173fb0"], ["amber-400", "#f2b66b"]];

/** Living reference for the shared design system. Not part of the client-facing demo. */
export default function DesignSystemPage() {
  return (
    <div className="bg-industrial min-h-dvh">
      <div className="mx-auto max-w-6xl space-y-20 px-6 py-16 pb-32">
        <header className="space-y-6">
          <Logo size="xl" glow />
          <SectionHeading eyebrow="T40 Platform" title="Design system" lead="Tokens and shared components used by the website, member app and management dashboard. Edit tokens in src/app/globals.css; components live in src/components/ui." />
        </header>

        <section className="space-y-6">
          <h2 className="text-eyebrow">Color · neutrals</h2>
          <div className="grid grid-cols-5 gap-3 md:grid-cols-10">
            {neutrals.map(([name, hex]) => (
              <div key={name}>
                <div className="aspect-square rounded-xl border border-line" style={{ background: hex }} />
                <p className="mt-2 text-xs font-medium">{name}</p>
                <p className="text-[0.65rem] text-steel-400">{hex}</p>
              </div>
            ))}
          </div>
          <h2 className="text-eyebrow pt-4">Color · accents</h2>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
            {accents.map(([name, hex]) => (
              <div key={name}>
                <div className="aspect-[2/1] rounded-xl" style={{ background: hex }} />
                <p className="mt-2 text-xs font-medium">{name}</p>
                <p className="text-[0.65rem] text-steel-400">{hex}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-eyebrow">Typography</h2>
          <Card className="space-y-6 p-8">
            <p className="text-display text-7xl">Hybrid <span className="italic text-blue-400">X</span></p>
            <p className="text-display text-4xl">Display · Barlow Condensed</p>
            <p className="text-lg">Body · Inter. Premium quality, close community, unmatched experience.</p>
            <p className="text-sm text-steel-300">Secondary text uses steel-300; muted text uses steel-400.</p>
            <p className="text-eyebrow">Eyebrow label · Gym & Fitness Arena</p>
          </Card>
        </section>

        <section className="space-y-6">
          <h2 className="text-eyebrow">Buttons</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button icon={<ArrowRight className="size-4" />}>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button size="sm" icon={<Plus className="size-4" />}>Small</Button>
            <Button size="lg">Large</Button>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-eyebrow">Badges & avatars</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="success" dot>Active</Badge>
            <Badge tone="blue">Booked</Badge>
            <Badge tone="warning">Pending</Badge>
            <Badge tone="danger">Expired</Badge>
            <Badge tone="amber">Streak 9</Badge>
            <Badge>Neutral</Badge>
            <span className="mx-3 h-6 w-px bg-line-strong" />
            <Avatar initials="OM" accent="blue" />
            <Avatar initials="FA" accent="white" />
            <Avatar initials="KA" accent="steel" size="lg" />
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-eyebrow">Demo data & illustrative photos</h2>
          <DemoNotice className="rounded-xl" />
          <p className="flex items-center gap-3 text-sm text-steel-300">Package price EGP 2,200 <DemoTag /></p>
          <div className="grid grid-cols-3 gap-3">
            <DemoPhoto src="/images/facility-dumbbells.jpg" alt="Dumbbell rack" className="aspect-[4/3]" />
            <DemoPhoto src="/images/class-barbell.jpg" alt="Barbell training" className="aspect-[4/3]" />
            <DemoPhoto label="Empty slot" className="aspect-[4/3]" />
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-6">
            <h2 className="text-eyebrow">Cards</h2>
            <StatCard label="Active members" value="412" icon={Users} delta={6} hint="vs last month" />
            <Card>
              <CardHeader><CardTitle>Hybrid X</CardTitle><Badge tone="blue">5:00 PM</Badge></CardHeader>
              <CardBody className="flex items-center gap-3 text-sm text-steel-300">
                <Dumbbell className="size-4 text-blue-400" /> Coach Adam · Studio A · 4 spots left
              </CardBody>
            </Card>
          </div>
          <div className="space-y-6">
            <h2 className="text-eyebrow">Form fields</h2>
            <Card className="space-y-4 p-6">
              <Field label="Full name"><Input placeholder="e.g. Nour Adel" /></Field>
              <Field label="Interested in" hint="Shown to the front desk in Leads">
                <Select defaultValue="Open Gym"><option>Open Gym</option><option>Hybrid X</option><option>Personal training</option></Select>
              </Field>
              <Button className="w-full">Book my free trial</Button>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
