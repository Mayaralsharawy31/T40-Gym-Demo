import type { ClassSession, DemoState, Member, Permission } from "@/types";
import { classes, trainers } from "@/data/gym";

/** Read-only helpers shared by all three interfaces. Pure functions only. */

export const planById = (s: DemoState, id: string) => s.plans.find((p) => p.id === id);
export const activePlans = (s: DemoState) => s.plans.filter((p) => p.active);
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

/* ---- Member app ---- */

export const memberPTBookings = (s: DemoState, memberId = s.currentMemberId) =>
  s.ptBookings.filter((b) => b.memberId === memberId).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export const memberPayments = (s: DemoState, memberId = s.currentMemberId) =>
  s.payments.filter((p) => p.memberId === memberId).sort((a, b) => b.paidAt.localeCompare(a.paidAt));

export const memberRequests = (s: DemoState, memberId = s.currentMemberId) =>
  s.requests.filter((r) => r.memberId === memberId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const memberOffers = (s: DemoState) => s.offers.filter((o) => new Date(o.validUntil) > new Date());

/** Splits class + PT bookings into upcoming and previous, for the "My bookings" screen. */
export const splitByTime = <T extends { startsAt: string }>(items: T[], now = new Date()) => ({
  upcoming: items.filter((i) => new Date(i.startsAt) >= now),
  previous: items.filter((i) => new Date(i.startsAt) < now).reverse(),
});

/* ---- Dashboard ---- */

export const currentEmployee = (s: DemoState) => s.employees.find((e) => e.id === s.currentEmployeeId);

export const hasPermission = (s: DemoState, permission: Permission, employeeId = s.currentEmployeeId) => {
  const emp = s.employees.find((e) => e.id === employeeId);
  const role = emp && s.roles.find((r) => r.id === emp.roleId);
  return !!role?.permissions.includes(permission);
};

export const pendingRequests = (s: DemoState) => s.requests.filter((r) => r.status === "pending");
export const pendingRegistrations = (s: DemoState) => s.registrations.filter((r) => r.status === "pending");
export const ptRequests = (s: DemoState) => s.ptBookings.filter((b) => b.status === "requested");

/** Check-ins per day for the current week (Sat → Fri, the Egyptian week), for the member home. */
export const weeklyAttendance = (s: DemoState, memberId = s.currentMemberId, now = new Date()) => {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 1) % 7)); // back to Saturday
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start.getTime() + i * 86_400_000);
    const visits = s.checkIns.filter((c) => c.memberId === memberId && isSameDay(new Date(c.at), day)).length;
    return { date: day, label: day.toLocaleDateString("en-US", { weekday: "narrow" }), visited: visits > 0, isToday: isSameDay(day, now), isFuture: day > now };
  });
};

export const isBookedBy = (s: DemoState, sessionId: string, memberId = s.currentMemberId) =>
  s.bookings.find((b) => b.sessionId === sessionId && b.memberId === memberId && b.status === "booked");
