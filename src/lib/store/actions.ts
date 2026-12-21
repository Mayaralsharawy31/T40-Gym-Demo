"use client";

import type { Employee, Lead, Member, MembershipPlan, MembershipRequest, Payment, Permission, PTBooking, Registration, Role } from "@/types";
import { newId, updateState } from "./demo-store";

/**
 * Every write the demo can make. Each action is used by at least one
 * interface, and its result is visible in the others:
 *
 *   Website  → submitLead          → Dashboard: Leads
 *   App      → bookSession/cancel  → Dashboard: Classes & bookings
 *   App      → checkIn             → Dashboard: Live check-ins
 *   Dashboard→ addMember/payment   → App + Dashboard reports
 *   Website  → bookTrial / registerOnline        → Dashboard: Leads / Registrations
 *   App      → requestRenewal / requestFreeze    → Dashboard: Requests
 *   App      → bookPT / cancelPT                 → Dashboard: Personal training
 *   Dashboard→ savePlan / togglePlan             → Website pricing + App renewal options
 *   Dashboard→ roles & employees                 → Dashboard menu adapts to permissions
 */

const now = () => new Date().toISOString();
const DAY = 86_400_000;

export function submitLead(input: Pick<Lead, "name" | "phone" | "interest"> & Partial<Pick<Lead, "email" | "preferredDate" | "note" | "kind">>) {
  const lead: Lead = { id: newId("lead"), source: "website", status: "new", createdAt: now(), ...input };
  updateState((s) => ({ ...s, leads: [lead, ...s.leads] }));
  return lead;
}

export function updateLeadStatus(leadId: string, status: Lead["status"]) {
  updateState((s) => ({ ...s, leads: s.leads.map((l) => (l.id === leadId ? { ...l, status } : l)) }));
}

export function bookSession(sessionId: string, memberId?: string) {
  updateState((s) => {
    const who = memberId ?? s.currentMemberId;
    const exists = s.bookings.some((b) => b.sessionId === sessionId && b.memberId === who && b.status === "booked");
    if (exists) return s;
    return { ...s, bookings: [...s.bookings, { id: newId("bk"), memberId: who, sessionId, status: "booked", createdAt: now() }] };
  });
}

export function cancelBooking(bookingId: string) {
  updateState((s) => ({ ...s, bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b)) }));
}

export function checkIn(memberId?: string, method: "qr" | "front-desk" = "qr") {
  updateState((s) => {
    const who = memberId ?? s.currentMemberId;
    return {
      ...s,
      checkIns: [{ id: newId("ci"), memberId: who, at: now(), method }, ...s.checkIns],
      members: s.members.map((m) => (m.id === who ? { ...m, stats: { ...m.stats, totalVisits: m.stats.totalVisits + 1 } } : m)),
    };
  });
}

export function addMember(input: Omit<Member, "id" | "joinedAt" | "stats" | "goals"> & { goals?: string[] }) {
  const member: Member = {
    id: newId("mem"),
    joinedAt: now(),
    goals: input.goals ?? [],
    stats: { weightKg: 0, bodyFatPct: 0, streakDays: 0, totalVisits: 0 },
    ...input,
  };
  updateState((s) => ({ ...s, members: [member, ...s.members] }));
  return member;
}

export function updateMember(memberId: string, patch: Partial<Member>) {
  updateState((s) => ({ ...s, members: s.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)) }));
}

export function recordPayment(input: Omit<Payment, "id" | "paidAt" | "status">) {
  updateState((s) => ({ ...s, payments: [{ id: newId("pay"), paidAt: now(), status: "paid", ...input }, ...s.payments] }));
}

export function postAnnouncement(title: string, body: string) {
  updateState((s) => ({ ...s, announcements: [{ id: newId("an"), title, body, createdAt: now() }, ...s.announcements] }));
}

/** Switch which member the mobile app is showing (handy during the pitch). */
export function switchMember(memberId: string) {
  updateState((s) => ({ ...s, currentMemberId: memberId }));
}

/* ---- Website ---- */

export function bookTrial(input: { name: string; phone: string; email?: string; interest: string; preferredDate: string; note?: string }) {
  return submitLead({ ...input, kind: "trial" });
}

export function registerOnline(input: Omit<Registration, "id" | "status" | "createdAt" | "memberId">) {
  const reg: Registration = { id: newId("reg"), status: "pending", createdAt: now(), ...input };
  updateState((s) => ({ ...s, registrations: [reg, ...s.registrations] }));
  return reg;
}

/** Front desk approves an online registration: it becomes a real member. */
export function approveRegistration(regId: string) {
  updateState((s) => {
    const reg = s.registrations.find((r) => r.id === regId);
    const plan = reg && s.plans.find((p) => p.id === reg.planId);
    if (!reg || !plan) return s;
    const memberId = newId("mem");
    const ends = new Date(new Date(reg.startDate).getTime() + plan.durationMonths * 30 * DAY).toISOString();
    const member: Member = {
      id: memberId, firstName: reg.firstName, lastName: reg.lastName, email: reg.email, phone: reg.phone, gender: reg.gender,
      joinedAt: now(), planId: plan.id, status: "active", membershipEndsAt: ends, goals: [],
      stats: { weightKg: 0, bodyFatPct: 0, streakDays: 0, totalVisits: 0 },
    };
    // A simulated online payment becomes a real payment record once the member exists.
    const payments = reg.payment
      ? [{ id: newId("pay"), memberId, amount: reg.payment.amount, method: reg.payment.method, description: `${plan.name} · online sign-up`, paidAt: reg.payment.paidAt, status: "paid" as const }, ...s.payments]
      : s.payments;
    return {
      ...s,
      members: [member, ...s.members],
      payments,
      registrations: s.registrations.map((r) => (r.id === regId ? { ...r, status: "approved", memberId } : r)),
    };
  });
}

export function rejectRegistration(regId: string) {
  updateState((s) => ({ ...s, registrations: s.registrations.map((r) => (r.id === regId ? { ...r, status: "rejected" } : r)) }));
}

/* ---- Membership requests (app → dashboard) ---- */

export function requestRenewal(planId: string, memberId?: string) {
  updateState((s) => ({
    ...s,
    requests: [{ id: newId("req"), memberId: memberId ?? s.currentMemberId, type: "renewal", planId, status: "pending", createdAt: now() }, ...s.requests],
  }));
}

export function requestFreeze(freezeFrom: string, freezeDays: number, reason?: string, memberId?: string) {
  updateState((s) => ({
    ...s,
    requests: [{ id: newId("req"), memberId: memberId ?? s.currentMemberId, type: "freeze", freezeFrom, freezeDays, reason, status: "pending", createdAt: now() }, ...s.requests],
  }));
}

/** Approving a renewal extends the membership and records the payment; approving a freeze pushes the end date. */
export function reviewRequest(requestId: string, decision: "approved" | "rejected") {
  updateState((s) => {
    const req = s.requests.find((r) => r.id === requestId);
    if (!req || req.status !== "pending") return s;
    const reviewed: MembershipRequest = { ...req, status: decision, reviewedBy: s.currentEmployeeId, reviewedAt: now() };
    let { members, payments } = s;
    if (decision === "approved") {
      const m = members.find((x) => x.id === req.memberId);
      if (m && req.type === "renewal") {
        const plan = s.plans.find((p) => p.id === req.planId) ?? s.plans.find((p) => p.id === m.planId)!;
        const from = Math.max(Date.now(), new Date(m.membershipEndsAt).getTime());
        const ends = new Date(from + plan.durationMonths * 30 * DAY).toISOString();
        members = members.map((x) => (x.id === m.id ? { ...x, planId: plan.id, status: "active", membershipEndsAt: ends } : x));
        payments = [{ id: newId("pay"), memberId: m.id, amount: plan.priceMonthly * plan.durationMonths, method: "card", description: `${plan.name} renewal`, paidAt: now(), status: "paid" }, ...payments];
      }
      if (m && req.type === "freeze") {
        const ends = new Date(new Date(m.membershipEndsAt).getTime() + (req.freezeDays ?? 0) * DAY).toISOString();
        members = members.map((x) => (x.id === m.id ? { ...x, status: "frozen", membershipEndsAt: ends } : x));
      }
    }
    return { ...s, members, payments, requests: s.requests.map((r) => (r.id === requestId ? reviewed : r)) };
  });
}

/* ---- Personal training ---- */

export function bookPT(input: { trainerId: string; startsAt: string; focus: string; durationMin?: number; memberId?: string }) {
  updateState((s) => {
    const booking: PTBooking = {
      id: newId("pt"), memberId: input.memberId ?? s.currentMemberId, trainerId: input.trainerId, startsAt: input.startsAt,
      durationMin: input.durationMin ?? 60, focus: input.focus, status: "requested", createdAt: now(),
    };
    return { ...s, ptBookings: [...s.ptBookings, booking] };
  });
}

export function setPTStatus(ptId: string, status: PTBooking["status"]) {
  updateState((s) => ({ ...s, ptBookings: s.ptBookings.map((b) => (b.id === ptId ? { ...b, status } : b)) }));
}

/* ---- Membership packages ---- */

export function savePlan(plan: Omit<MembershipPlan, "id"> & { id?: string }) {
  updateState((s) => {
    if (plan.id && s.plans.some((p) => p.id === plan.id)) {
      return { ...s, plans: s.plans.map((p) => (p.id === plan.id ? ({ ...p, ...plan } as MembershipPlan) : p)) };
    }
    return { ...s, plans: [...s.plans, { ...plan, id: newId("plan") } as MembershipPlan] };
  });
}

export function togglePlan(planId: string) {
  updateState((s) => ({ ...s, plans: s.plans.map((p) => (p.id === planId ? { ...p, active: !p.active } : p)) }));
}

/* ---- Staff, roles & permissions ---- */

export function saveEmployee(emp: Omit<Employee, "id" | "joinedAt"> & { id?: string }) {
  updateState((s) => {
    if (emp.id && s.employees.some((e) => e.id === emp.id)) {
      return { ...s, employees: s.employees.map((e) => (e.id === emp.id ? ({ ...e, ...emp } as Employee) : e)) };
    }
    return { ...s, employees: [...s.employees, { ...emp, id: newId("emp"), joinedAt: now() } as Employee] };
  });
}

export function setRolePermission(roleId: string, permission: Permission, enabled: boolean) {
  updateState((s) => ({
    ...s,
    roles: s.roles.map((r) =>
      r.id !== roleId || r.id === "role-owner" // the owner always keeps full access
        ? r
        : { ...r, permissions: enabled ? [...new Set([...r.permissions, permission])] : r.permissions.filter((p) => p !== permission) },
    ),
  }));
}

export function saveRole(role: Omit<Role, "id"> & { id?: string }) {
  updateState((s) => {
    if (role.id && s.roles.some((r) => r.id === role.id)) return { ...s, roles: s.roles.map((r) => (r.id === role.id ? ({ ...r, ...role } as Role) : r)) };
    return { ...s, roles: [...s.roles, { ...role, id: newId("role") } as Role] };
  });
}

/** "View dashboard as…": switch the signed-in employee to demo how permissions change the menu. */
export function switchEmployee(employeeId: string) {
  updateState((s) => ({ ...s, currentEmployeeId: employeeId }));
}

/* ---- Member app: notifications & settings ---- */

export function markNotificationsRead() {
  updateState((s) => ({ ...s, notificationsReadAt: now() }));
}

export function updatePreferences(patch: Partial<NonNullable<Member["preferences"]>>, memberId?: string) {
  updateState((s) => {
    const who = memberId ?? s.currentMemberId;
    return {
      ...s,
      members: s.members.map((m) => (m.id === who ? { ...m, preferences: { ...DEFAULT_PREFERENCES, ...m.preferences, ...patch } } : m)),
    };
  });
}

export const DEFAULT_PREFERENCES = { classReminders: true, offers: true, announcements: true };

/* ---- Coach app ---- */

export function switchCoach(trainerId: string) {
  updateState((s) => ({ ...s, currentTrainerId: trainerId }));
}

/** Coach marks a class booking as attended / no-show (or back to booked). */
export function setBookingStatus(bookingId: string, status: "booked" | "attended" | "no-show") {
  updateState((s) => ({ ...s, bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)) }));
}
