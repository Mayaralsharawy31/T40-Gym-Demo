import type { ClassSession, DemoState, Member } from "@/types";
import { classes, plans, trainers } from "@/data/gym";

/** Read-only helpers shared by all three interfaces. Pure functions only. */

export const planById = (id: string) => plans.find((p) => p.id === id);
export const trainerById = (id: string) => trainers.find((t) => t.id === id);
export const classById = (id: string) => classes.find((c) => c.id === id);

export const currentMember = (s: DemoState): Member | undefined => s.members.find((m) => m.id === s.currentMemberId);

export const bookedCount = (s: DemoState, sessionId: string) =>
  s.bookings.filter((b) => b.sessionId === sessionId && (b.status === "booked" || b.status === "attended")).length;

export const spotsLeft = (s: DemoState, session: ClassSession) => Math.max(0, session.capacity - bookedCount(s, session.id));

export const upcomingSessions = (s: DemoState, from = new Date()) =>
  s.sessions.filter((x) => new Date(x.startsAt) >= from).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export const memberBookings = (s: DemoState, memberId = s.currentMemberId) =>
  s.bookings
    .filter((b) => b.memberId === memberId)
    .map((b) => ({ booking: b, session: s.sessions.find((x) => x.id === b.sessionId)! }))
    .filter((x) => x.session)
    .sort((a, b) => a.session.startsAt.localeCompare(b.session.startsAt));

export const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export const checkInsToday = (s: DemoState) => s.checkIns.filter((c) => isSameDay(new Date(c.at), new Date()));

export const activeMembers = (s: DemoState) => s.members.filter((m) => m.status === "active");

export const revenueThisMonth = (s: DemoState) => {
  const now = new Date();
  return s.payments
    .filter((p) => p.status === "paid" && new Date(p.paidAt).getMonth() === now.getMonth() && new Date(p.paidAt).getFullYear() === now.getFullYear())
    .reduce((sum, p) => sum + p.amount, 0);
};

export const expiringSoon = (s: DemoState, days = 7) => {
  const limit = Date.now() + days * 86_400_000;
  return s.members.filter((m) => m.status === "active" && new Date(m.membershipEndsAt).getTime() <= limit);
};
