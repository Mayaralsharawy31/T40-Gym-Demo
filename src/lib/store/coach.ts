import type { DemoState } from "@/types";
import { trainerById } from "./selectors";

/** Read-only helpers for the coach app. */

export const DEFAULT_COACH_ID = "tr-lina";
export const currentCoachId = (s: DemoState) => s.currentTrainerId ?? DEFAULT_COACH_ID;
export const currentCoach = (s: DemoState) => trainerById(currentCoachId(s));

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** The coach's classes on a given day, in time order. */
export const coachSessionsOn = (s: DemoState, day: Date, trainerId = currentCoachId(s)) =>
  s.sessions.filter((x) => x.trainerId === trainerId && sameDay(new Date(x.startsAt), day)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

/** Confirmed PT sessions on a given day. */
export const coachPTOn = (s: DemoState, day: Date, trainerId = currentCoachId(s)) =>
  s.ptBookings.filter((b) => b.trainerId === trainerId && b.status !== "cancelled" && b.status !== "requested" && sameDay(new Date(b.startsAt), day)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export const coachPTRequests = (s: DemoState, trainerId = currentCoachId(s)) =>
  s.ptBookings.filter((b) => b.trainerId === trainerId && b.status === "requested" && new Date(b.startsAt).getTime() > Date.now()).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export const coachUpcomingPT = (s: DemoState, trainerId = currentCoachId(s)) =>
  s.ptBookings.filter((b) => b.trainerId === trainerId && b.status === "confirmed" && new Date(b.startsAt).getTime() > Date.now()).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

/** Members who train with this coach: assigned coach, an active plan or PT sessions. */
export function coachClients(s: DemoState, trainerId = currentCoachId(s)) {
  const ids = new Set<string>();
  s.members.forEach((m) => m.trainerId === trainerId && ids.add(m.id));
  s.trainingPlans.forEach((p) => p.trainerId === trainerId && p.status === "active" && ids.add(p.memberId));
  s.ptBookings.forEach((b) => b.trainerId === trainerId && b.status !== "cancelled" && ids.add(b.memberId));
  return s.members.filter((m) => ids.has(m.id)).sort((a, b) => (a.id === s.currentMemberId ? -1 : b.id === s.currentMemberId ? 1 : a.firstName.localeCompare(b.firstName)));
}

/** Class bookings that count for the roster (not cancelled). */
export const roster = (s: DemoState, sessionId: string) =>
  s.bookings.filter((b) => b.sessionId === sessionId && b.status !== "cancelled");

export const lastVisit = (s: DemoState, memberId: string) => s.checkIns.find((c) => c.memberId === memberId)?.at;

/** Display name for a booking: members, or website guests ("guest:<leadId>"). */
export function attendeeName(s: DemoState, memberId: string) {
  if (memberId.startsWith("guest:")) {
    const lead = s.leads.find((l) => l.id === memberId.slice(6));
    return { name: lead ? `${lead.name}` : "Guest", guest: true };
  }
  const m = s.members.find((x) => x.id === memberId);
  return { name: m ? `${m.firstName} ${m.lastName}` : "Member", guest: false };
}
