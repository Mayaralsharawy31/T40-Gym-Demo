import type { DemoState } from "@/types";
import { classById, planById, trainerById } from "./selectors";
import { DEFAULT_PREFERENCES } from "./actions";

export interface AppNotification {
  id: string;
  kind: "announcement" | "request" | "pt" | "class" | "membership" | "payment";
  title: string;
  body: string;
  at: string;
  href?: string;
}

const DAY = 86_400_000;

/**
 * Member notifications, derived from the shared store: announcements from the
 * dashboard, decisions on renewal and freeze requests, PT confirmations, class
 * reminders, membership expiry and payments. Nothing extra is stored except
 * when the member last opened the list (notificationsReadAt).
 */
export function memberNotifications(s: DemoState, now = new Date()): AppNotification[] {
  const me = s.members.find((m) => m.id === s.currentMemberId);
  if (!me) return [];
  const prefs = { ...DEFAULT_PREFERENCES, ...me.preferences };
  const list: AppNotification[] = [];
  const t = now.getTime();

  if (prefs.announcements) {
    for (const a of s.announcements) list.push({ id: a.id, kind: "announcement", title: a.title, body: a.body, at: a.createdAt });
  }

  for (const r of s.requests.filter((x) => x.memberId === me.id)) {
    const what = r.type === "renewal" ? `Renewal${r.planId ? ` to ${planById(s, r.planId)?.name}` : ""}` : `Freeze for ${r.freezeDays} days`;
    if (r.status === "pending") list.push({ id: `${r.id}-sent`, kind: "request", title: `${r.type === "renewal" ? "Renewal" : "Freeze"} request sent`, body: `${what} is waiting for the front desk.`, at: r.createdAt, href: "/app/membership" });
    else list.push({ id: `${r.id}-${r.status}`, kind: "request", title: `${r.type === "renewal" ? "Renewal" : "Freeze"} ${r.status}`, body: r.status === "approved" ? `${what} was approved.` : `${what} was not approved. Ask the front desk for details.`, at: r.reviewedAt ?? r.createdAt, href: "/app/membership" });
  }

  for (const b of s.ptBookings.filter((x) => x.memberId === me.id && new Date(x.startsAt).getTime() > t - DAY)) {
    const coach = trainerById(b.trainerId)?.name;
    if (b.status === "confirmed") list.push({ id: `${b.id}-ok`, kind: "pt", title: "PT session confirmed", body: `${coach} · ${new Date(b.startsAt).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}`, at: b.createdAt, href: "/app/personal-training" });
    if (b.status === "requested") list.push({ id: `${b.id}-req`, kind: "pt", title: "PT request sent", body: `${coach} will confirm your session soon.`, at: b.createdAt, href: "/app/personal-training" });
  }

  if (prefs.classReminders) {
    for (const b of s.bookings.filter((x) => x.memberId === me.id && x.status === "booked")) {
      const session = s.sessions.find((x) => x.id === b.sessionId);
      if (!session) continue;
      const start = new Date(session.startsAt).getTime();
      if (start > t && start - t < 2 * DAY) {
        list.push({ id: `${b.id}-rem`, kind: "class", title: `Coming up: ${classById(session.classId)?.name}`, body: `${new Date(session.startsAt).toLocaleString("en-GB", { weekday: "long", hour: "numeric", minute: "2-digit" })} · ${session.room}`, at: b.createdAt, href: "/app/classes?tab=bookings" });
      }
    }
  }

  const ends = new Date(me.membershipEndsAt).getTime();
  const daysLeft = Math.ceil((ends - t) / DAY);
  if (daysLeft <= 14) {
    list.push({ id: `end-${me.membershipEndsAt}`, kind: "membership", title: daysLeft > 0 ? `Membership ends in ${daysLeft} days` : "Membership expired", body: "Renew in the app to keep training without a break.", at: new Date(Math.min(t, ends - 14 * DAY)).toISOString(), href: "/app/membership" });
  }

  for (const p of s.payments.filter((x) => x.memberId === me.id && x.status === "paid" && t - new Date(x.paidAt).getTime() < 30 * DAY)) {
    list.push({ id: `${p.id}-paid`, kind: "payment", title: "Payment received", body: `${p.description} · EGP ${p.amount.toLocaleString("en-US")}`, at: p.paidAt, href: "/app/payments" });
  }

  return list.filter((n) => new Date(n.at).getTime() <= t + 60_000).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 25);
}

export function unreadCount(s: DemoState, now = new Date()) {
  const since = s.notificationsReadAt ? new Date(s.notificationsReadAt).getTime() : 0;
  return memberNotifications(s, now).filter((n) => new Date(n.at).getTime() > since).length;
}
