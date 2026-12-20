"use client";

import { useState } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { Confirmation, FieldError, isEmail, isPhone, refFrom } from "@/components/site/forms";
import { submitLead } from "@/lib/store/actions";

const TOPICS = ["Memberships & prices", "Classes", "Personal training", "Corporate or group offers", "Something else"];

/** Contact form: creates a "contact" lead in the dashboard. */
export function ContactForm() {
  const [f, setF] = useState({ name: "", phone: "", email: "", topic: TOPICS[0], message: "" });
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const errors = {
    name: f.name.trim().length < 2 ? "Please enter your name." : "",
    phone: !isPhone(f.phone) ? "Please enter a valid mobile number." : "",
    email: !isEmail(f.email.trim()) ? "That email doesn't look right." : "",
    message: f.message.trim().length < 5 ? "Please write a short message." : "",
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const lead = submitLead({ kind: "contact", name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() || undefined, interest: f.topic, note: f.message.trim() });
    setDone(lead.id);
  }

  if (done) {
    return (
      <div className="mt-8 rounded-card border border-line bg-ink-900/60 p-8">
        <Confirmation title="Message sent" reference={refFrom(done)} actions={<Button variant="outline" onClick={() => { setDone(null); setTried(false); setF({ ...f, message: "" }); }}>Send another</Button>}>
          Thanks, {f.name.split(" ")[0]}. Our team will get back to you by phone or WhatsApp.
        </Confirmation>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /><FieldError>{tried && errors.name}</FieldError></Field>
        <Field label="Mobile number"><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="01x xxxx xxxx" /><FieldError>{tried && errors.phone}</FieldError></Field>
        <Field label="Email (optional)"><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /><FieldError>{tried && errors.email}</FieldError></Field>
        <Field label="Topic"><Select value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</Select></Field>
      </div>
      <Field label="Message"><Textarea value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /><FieldError>{tried && errors.message}</FieldError></Field>
      <Button type="submit">Send message</Button>
    </form>
  );
}
