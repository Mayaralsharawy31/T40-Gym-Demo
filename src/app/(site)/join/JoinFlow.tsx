"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Building2, Check, CreditCard, Loader2, Lock, Smartphone, Wallet } from "lucide-react";
import { Button, Field, Input, Select } from "@/components/ui";
import { buttonClasses } from "@/components/ui/Button";
import { DemoTag } from "@/components/shared/DemoTag";
import { Confirmation, FieldError, isEmail, isPhone, refFrom } from "@/components/site/forms";
import { planPeriod, planTotal } from "@/components/site/plans";
import { seedPlans } from "@/data/gym";
import { registerOnline } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { activePlans } from "@/lib/store/selectors";
import { cn, formatEGP } from "@/lib/utils";
import type { Registration } from "@/types";

type Method = NonNullable<Registration["payment"]>["method"];
const METHODS: { id: Method; label: string; icon: typeof CreditCard }[] = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "instapay", label: "InstaPay", icon: Smartphone },
  { id: "vodafone-cash", label: "Vodafone Cash", icon: Wallet },
];
const STEPS = ["Package", "Your details", "Start & payment"];
const today = () => new Date().toISOString().slice(0, 10);

/**
 * Online registration: package → details → start date & payment.
 * Payment is simulated: no card details are collected and no money moves.
 * The registration appears in the dashboard under Requests → Online sign-ups.
 */
export function JoinFlow() {
  const state = useDemoState();
  const params = useSearchParams();
  const plans = state ? activePlans(state) : seedPlans.filter((p) => p.active);
  const [step, setStep] = useState(0);
  const [planId, setPlanId] = useState(params.get("plan") ?? "");
  const plan = plans.find((p) => p.id === planId) ?? plans.find((p) => p.highlighted) ?? plans[0];
  const [d, setD] = useState({ firstName: "", lastName: "", email: "", phone: "", gender: "female" as "male" | "female" });
  const [start, setStart] = useState(today());
  const [pay, setPay] = useState<"online" | "pay-at-gym">("online");
  const [method, setMethod] = useState<Method>("card");
  const [tried, setTried] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<Registration | null>(null);

  const errors = {
    firstName: d.firstName.trim().length < 2 ? "Required" : "",
    lastName: d.lastName.trim().length < 2 ? "Required" : "",
    email: !d.email.trim() || !isEmail(d.email.trim()) ? "Enter a valid email." : "",
    phone: !isPhone(d.phone) ? "Enter a valid Egyptian mobile number." : "",
  };
  const detailsOk = !Object.values(errors).some(Boolean);

  function next() {
    if (step === 1) {
      setTried(true);
      if (!detailsOk) return;
    }
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submit() {
    if (!plan) return;
    const base = {
      firstName: d.firstName.trim(), lastName: d.lastName.trim(), email: d.email.trim(), phone: d.phone.trim(), gender: d.gender,
      planId: plan.id, startDate: new Date(start).toISOString(), paymentPreference: pay,
    } as const;
    if (pay === "pay-at-gym") {
      setDone(registerOnline(base));
      return;
    }
    // Simulated payment: a short "processing" moment, then a confirmed demo transaction.
    setProcessing(true);
    setTimeout(() => {
      const reg = registerOnline({
        ...base,
        payment: { method, amount: planTotal(plan), reference: `PAY-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, paidAt: new Date().toISOString() },
      });
      setProcessing(false);
      setDone(reg);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1600);
  }

  if (done && plan) {
    return (
      <section className="led-divider bg-ink-900">
        <div className="mx-auto max-w-2xl px-5 py-20 md:py-24">
          <Confirmation
            title={done.payment ? "Payment received" : "Registration received"}
            reference={refFrom(done.id)}
            actions={<>
              <Link href="/" className={buttonClasses({ variant: "outline" })}>Back to home</Link>
              <Link href="/classes" className={buttonClasses({})}>Explore classes</Link>
            </>}
          >
            Welcome to T40, {done.firstName}. Your <span className="text-bone">{plan.name}</span> membership starts on {new Date(done.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}.
            {done.payment
              ? <> We received {formatEGP(done.payment.amount)} by {METHODS.find((m) => m.id === done.payment!.method)?.label} (transaction {done.payment.reference}, simulated).</>
              : <> Please pay {formatEGP(planTotal(plan))} at reception on your first visit.</>}
            {" "}Our front desk will confirm your membership and send your member app login to {done.email}.
          </Confirmation>
        </div>
      </section>
    );
  }

  return (
    <section className="led-divider bg-ink-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-[1fr_20rem]">
        <div>
          {/* Steps */}
          <ol className="mb-10 flex gap-2">
            {STEPS.map((s, i) => (
              <li key={s} className="flex-1">
                <div className={cn("h-1 rounded-full", i <= step ? "bg-blue-500" : "bg-white/10")} />
                <p className={cn("mt-2 text-xs font-medium uppercase tracking-wider", i === step ? "text-bone" : "text-steel-400")}>
                  <span className="hidden sm:inline">{i + 1}. </span>{s}
                </p>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className="space-y-3 animate-fade-up">
              {plans.map((p) => (
                <button key={p.id} type="button" onClick={() => setPlanId(p.id)} aria-pressed={plan?.id === p.id}
                  className={cn("flex w-full items-center gap-4 rounded-xl border p-5 text-left transition-colors", plan?.id === p.id ? "border-blue-500 bg-blue-500/10" : "border-line hover:border-line-strong")}>
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", plan?.id === p.id ? "border-blue-400 bg-blue-500" : "border-steel-400")}>
                    {plan?.id === p.id && <Check className="size-3 text-white" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-display text-2xl font-bold uppercase tracking-tight">{p.name}{p.badge && <span className="rounded-full bg-blue-500/20 px-2 py-0.5 font-sans text-[0.65rem] font-semibold normal-case tracking-normal text-blue-300">{p.badge}</span>}</span>
                    <span className="block text-sm text-steel-300">{p.description}</span>
                  </span>
                  <span className="shrink-0 text-right"><span className="block font-semibold">{formatEGP(p.priceMonthly)}</span><span className="text-xs text-steel-400">per month</span></span>
                </button>
              ))}
              <p className="pt-1 text-xs text-steel-400">Sample prices<DemoTag /> · <Link href="/membership" className="text-blue-400 hover:text-blue-300">Compare packages</Link></p>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2 animate-fade-up">
              <Field label="First name"><Input value={d.firstName} onChange={(e) => setD({ ...d, firstName: e.target.value })} autoComplete="given-name" /><FieldError>{tried && errors.firstName}</FieldError></Field>
              <Field label="Last name"><Input value={d.lastName} onChange={(e) => setD({ ...d, lastName: e.target.value })} autoComplete="family-name" /><FieldError>{tried && errors.lastName}</FieldError></Field>
              <Field label="Email"><Input type="email" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} autoComplete="email" /><FieldError>{tried && errors.email}</FieldError></Field>
              <Field label="Mobile number"><Input value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="01x xxxx xxxx" /><FieldError>{tried && errors.phone}</FieldError></Field>
              <Field label="Gender">
                <Select value={d.gender} onChange={(e) => setD({ ...d, gender: e.target.value as "male" | "female" })}>
                  <option value="female">Female</option><option value="male">Male</option>
                </Select>
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-fade-up">
              <Field label="Start date" hint="You can start any day in the next 30 days.">
                <Input type="date" value={start} min={today()} max={new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10)} onChange={(e) => setStart(e.target.value || today())} className="sm:max-w-xs" />
              </Field>
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-steel-300">Payment</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([["online", "Pay online now", Lock], ["pay-at-gym", "Pay at the gym", Building2]] as const).map(([id, label, I]) => (
                    <button key={id} type="button" onClick={() => setPay(id)} aria-pressed={pay === id}
                      className={cn("flex items-center gap-3 rounded-xl border p-4 text-left transition-colors", pay === id ? "border-blue-500 bg-blue-500/10" : "border-line hover:border-line-strong")}>
                      <I className={cn("size-5", pay === id ? "text-blue-400" : "text-steel-300")} />
                      <span className="font-medium">{label}</span>
                    </button>
                  ))}
                </div>
                {pay === "online" && (
                  <div className="mt-4 rounded-xl border border-line bg-ink-800 p-5 animate-fade-up">
                    <p className="text-sm text-steel-300">Choose a method</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {METHODS.map((m) => (
                        <button key={m.id} type="button" onClick={() => setMethod(m.id)} aria-pressed={method === m.id}
                          className={cn("flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors", method === m.id ? "border-bone bg-bone text-ink-900" : "border-line text-steel-200 hover:text-bone")}>
                          <m.icon className="size-4" />{m.label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-steel-400">
                      <Lock className="mt-0.5 size-3.5 shrink-0" />
                      Demo only: this simulates the payment step. No card details are requested and no money is charged. A real payment gateway would be connected here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
            {step > 0 ? <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={processing}>Back</Button> : <span />}
            {step < 2 ? (
              <Button onClick={next}>Continue</Button>
            ) : (
              <Button onClick={submit} disabled={processing} size="lg">
                {processing ? <><Loader2 className="size-4 animate-spin" /> Processing…</> : pay === "online" ? `Pay ${plan ? formatEGP(planTotal(plan)) : ""}` : "Complete registration"}
              </Button>
            )}
          </div>
        </div>

        {/* Summary */}
        {plan && (
          <aside className="h-fit rounded-card border border-line bg-ink-800 p-6 lg:sticky lg:top-28">
            <p className="text-eyebrow">Summary</p>
            <p className="mt-4 font-display text-3xl font-bold uppercase tracking-tight">{plan.name}</p>
            <p className="mt-1 text-sm text-steel-300">{plan.description}</p>
            <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-steel-400">Billing</dt><dd>Every {planPeriod(plan)}</dd></div>
              <div className="flex justify-between"><dt className="text-steel-400">Starts</dt><dd>{new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</dd></div>
              {d.firstName && <div className="flex justify-between gap-4"><dt className="text-steel-400">Member</dt><dd className="truncate">{d.firstName} {d.lastName}</dd></div>}
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>Total today</dt><dd>{formatEGP(planTotal(plan))}</dd></div>
            </dl>
          </aside>
        )}
      </div>
    </section>
  );
}
