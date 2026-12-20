"use client";

import type { Lead, Member, Payment } from "@/types";
import { newId, updateState } from "./demo-store";

/**
 * Every write the demo can make. Each action is used by at least one
 * interface, and its result is visible in the others:
 *
 *   Website  → submitLead          → Dashboard: Leads
 *   App      → bookSession/cancel  → Dashboard: Classes & bookings
 *   App      → checkIn             → Dashboard: Live check-ins
 *   Dashboard→ addMember/payment   → App + Dashboard reports
 */

const now = () => new Date().toISOString();

export function submitLead(input: Pick<Lead, "name" | "phone" | "interest"> & Partial<Pick<Lead, "email" | "preferredDate" | "note">>) {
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
