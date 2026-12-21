"use client";

import { useState } from "react";
import { BadgeCheck, Bell, LogOut, Tag, UserCheck, UserPen, Wallet } from "lucide-react";
import { toast } from "@/components/shared/Toaster";
import { DEFAULT_PREFERENCES, updateMember, updatePreferences } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { unreadCount } from "@/lib/store/notifications";
import { currentMember, planById } from "@/lib/store/selectors";
import { cn, formatDate, initials } from "@/lib/utils";
import type { Member } from "@/types";
import { Chip, Group, Loading, PageHeader, Row, SectionLabel, Sheet, Toggle, btnPrimary, inputLight } from "../ui";

const GOALS = ["Build strength", "Lose fat", "Build muscle", "Improve fitness", "Mobility", "Stay consistent"];

/** Profile: account details, goals, shortcuts to membership screens and settings. */
export default function ProfilePage() {
  const state = useDemoState();
  const [editing, setEditing] = useState(false);
  if (!state) return <Loading />;

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const prefs = { ...DEFAULT_PREFERENCES, ...me.preferences };
  const unread = unreadCount(state);

  const toggleGoal = (g: string) =>
    updateMember(me.id, { goals: me.goals.includes(g) ? me.goals.filter((x) => x !== g) : [...me.goals, g] });

  return (
    <div className="pb-10">
      <PageHeader title="Profile" />

      <div className="mx-5 mt-4 flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-graphite text-lg font-semibold text-white">{initials(me.firstName, me.lastName)}</span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-graphite">{me.firstName} {me.lastName}</p>
          <p className="truncate text-sm text-slate">{plan?.name} · member since {formatDate(me.joinedAt, { month: "long", year: "numeric" })}</p>
        </div>
      </div>

      <div className="mt-5">
        <Group>
          <Row href="/app/membership" title="Membership" subtitle={`Valid until ${formatDate(me.membershipEndsAt, { day: "numeric", month: "long" })}`} leading={<BadgeCheck className="size-5 text-blue-600" />} />
          <Row href="/app/personal-training" title="Personal training" leading={<UserCheck className="size-5 text-blue-600" />} />
          <Row href="/app/payments" title="Payments" leading={<Wallet className="size-5 text-blue-600" />} />
          <Row href="/app/offers" title="Offers" leading={<Tag className="size-5 text-blue-600" />} />
          <Row href="/app/notifications" title="Notifications" leading={<Bell className="size-5 text-blue-600" />}
            trailing={unread > 0 ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-blue-600 px-1.5 text-[0.7rem] font-semibold text-white">{unread}</span> : undefined} />
        </Group>
      </div>

      <SectionLabel action={<button onClick={() => setEditing(true)} className="text-sm font-medium text-blue-600">Edit</button>}>Personal details</SectionLabel>
      <Group>
        <Detail label="Phone" value={me.phone} />
        <Detail label="Email" value={me.email} />
        <Detail label="Weight" value={`${me.stats.weightKg} kg`} />
      </Group>

      <SectionLabel>My goals</SectionLabel>
      <div className="flex flex-wrap gap-2 px-5">
        {GOALS.map((g) => <Chip key={g} active={me.goals.includes(g)} onClick={() => toggleGoal(g)}>{g}</Chip>)}
      </div>

      <SectionLabel>Notifications</SectionLabel>
      <Group>
        <Setting label="Class reminders" hint="Before classes you booked" checked={prefs.classReminders} onChange={(v) => updatePreferences({ classReminders: v })} />
        <Setting label="Gym news" hint="Announcements from T40" checked={prefs.announcements} onChange={(v) => updatePreferences({ announcements: v })} />
      </Group>

      <div className="mt-6">
        <Group>
          <Row onClick={() => toast("Sign-out is turned off in the demo.", "info")} chevron={false} title={<span className="text-red-600">Sign out</span>} leading={<LogOut className="size-5 text-red-600" />} />
        </Group>
      </div>
      <p className="mt-6 px-5 text-center text-[0.7rem] text-slate/80">Demo preview · sample member data</p>

      <EditDetails member={me} open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
      <span className="text-slate">{label}</span>
      <span className="min-w-0 truncate text-graphite">{value}</span>
    </div>
  );
}

function Setting({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-graphite">{label}</p>
        <p className="truncate text-xs text-slate">{hint}</p>
      </div>
      <Toggle label={label} checked={checked} onChange={onChange} />
    </div>
  );
}

function EditDetails({ member, open, onClose }: { member: Member; open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ firstName: member.firstName, lastName: member.lastName, phone: member.phone, email: member.email, weight: String(member.stats.weightKg) });
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  function save() {
    if (!form.firstName.trim() || !form.lastName.trim()) return setError("Please enter your first and last name.");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Please enter a valid phone number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Please enter a valid email.");
    const weight = Number(form.weight);
    updateMember(member.id, {
      firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.trim(), email: form.email.trim(),
      stats: { ...member.stats, weightKg: weight > 20 && weight < 300 ? weight : member.stats.weightKg },
    });
    toast("Details saved.");
    setError("");
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} title="Personal details">
      <div className="space-y-3 px-5 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <Field label="First name"><input value={form.firstName} onChange={set("firstName")} autoComplete="given-name" className={inputLight} /></Field>
          <Field label="Last name"><input value={form.lastName} onChange={set("lastName")} autoComplete="family-name" className={inputLight} /></Field>
        </div>
        <Field label="Phone"><input value={form.phone} onChange={set("phone")} type="tel" inputMode="tel" autoComplete="tel" className={inputLight} /></Field>
        <Field label="Email"><input value={form.email} onChange={set("email")} type="email" inputMode="email" autoComplete="email" className={inputLight} /></Field>
        <Field label="Weight (kg)"><input value={form.weight} onChange={set("weight")} inputMode="decimal" className={inputLight} /></Field>
        {error && <p className={cn("text-sm text-red-600")}>{error}</p>}
        <button onClick={save} className={cn(btnPrimary, "w-full")}>Save</button>
      </div>
    </Sheet>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-xs font-medium text-slate">{label}</span>
      {children}
    </label>
  );
}
