/**
 * Shared domain types for the whole T40 platform.
 * The website, the member app and the management dashboard all read and
 * write these same shapes, which is what makes the demo feel "connected".
 */

export type ID = string;
/** ISO date-time string, e.g. "2026-12-21T17:00:00.000Z" */
export type ISODate = string;

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface GymInfo {
  name: string;
  shortName: string;
  tagline: string;
  motto: string;
  address: { line1: string; line2: string; area: string; city: string };
  mapsUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  hours: { days: string; open: string; close: string }[];
  stats: { label: string; value: string }[];
  amenities: { id: ID; title: string; description: string; icon: string }[];
}

export interface MembershipPlan {
  id: ID;
  name: string;
  priceMonthly: number; // EGP
  durationMonths: number;
  description: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
}

export interface Trainer {
  id: ID;
  name: string;
  role: string;
  specialties: string[];
  bio: string;
  yearsExperience: number;
  rating: number;
  initials: string;
  accent: "blue" | "steel" | "white";
}

export type ClassCategory = "HIIT" | "Strength" | "Pilates" | "Cardio" | "Mobility" | "Boxing";
export type Intensity = "Low" | "Medium" | "High";

/** A class type, e.g. "Hybrid X". */
export interface GymClass {
  id: ID;
  name: string;
  category: ClassCategory;
  description: string;
  durationMin: number;
  intensity: Intensity;
  trainerIds: ID[];
}

/** A concrete, bookable occurrence of a class. */
export interface ClassSession {
  id: ID;
  classId: ID;
  trainerId: ID;
  startsAt: ISODate;
  capacity: number;
  room: string;
}

export type MemberStatus = "active" | "frozen" | "expired" | "pending";

export interface Member {
  id: ID;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: "male" | "female";
  joinedAt: ISODate;
  planId: ID;
  status: MemberStatus;
  membershipEndsAt: ISODate;
  trainerId?: ID;
  goals: string[];
  stats: { weightKg: number; bodyFatPct: number; streakDays: number; totalVisits: number };
}

export type BookingStatus = "booked" | "attended" | "cancelled" | "no-show";

export interface Booking {
  id: ID;
  memberId: ID;
  sessionId: ID;
  status: BookingStatus;
  createdAt: ISODate;
}

export interface CheckIn {
  id: ID;
  memberId: ID;
  at: ISODate;
  method: "qr" | "front-desk";
}

export type PaymentMethod = "cash" | "card" | "instapay" | "vodafone-cash";

export interface Payment {
  id: ID;
  memberId: ID;
  amount: number; // EGP
  method: PaymentMethod;
  description: string;
  paidAt: ISODate;
  status: "paid" | "pending" | "refunded";
}

export type LeadStatus = "new" | "contacted" | "trial-booked" | "converted" | "lost";
export type LeadSource = "website" | "instagram" | "walk-in" | "referral" | "partner";

/** Created by the public website (free trial / contact forms). */
export interface Lead {
  id: ID;
  name: string;
  phone: string;
  email?: string;
  interest: string;
  source: LeadSource;
  status: LeadStatus;
  createdAt: ISODate;
  preferredDate?: ISODate;
  note?: string;
}

export interface Offer {
  id: ID;
  title: string;
  description: string;
  code?: string;
  partner?: string;
  validUntil: ISODate;
  audience: "public" | "members";
}

export interface Announcement {
  id: ID;
  title: string;
  body: string;
  createdAt: ISODate;
  pinned?: boolean;
}

export interface WorkoutPlan {
  id: ID;
  memberId: ID;
  title: string;
  assignedBy: ID; // trainer id
  days: { day: string; focus: string; exercises: { name: string; sets: number; reps: string }[] }[];
}

/** Everything persisted in localStorage. */
export interface DemoState {
  version: number;
  currentMemberId: ID; // who is "logged in" to the member app
  members: Member[];
  sessions: ClassSession[];
  bookings: Booking[];
  checkIns: CheckIn[];
  payments: Payment[];
  leads: Lead[];
  announcements: Announcement[];
  offers: Offer[];
  workoutPlans: WorkoutPlan[];
}
