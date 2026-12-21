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
  stats: { label: string; value: string; demo?: boolean }[];
  amenities: { id: ID; title: string; description: string; icon: string; demo?: boolean }[];
  /** Keys of GymInfo that are placeholders, not confirmed by T40. Shown with a "Demo data" tag. */
  demoFields: (keyof GymInfo)[];
}

/** A membership package. Managed in the dashboard, shown on the website and in the app. */
export interface MembershipPlan {
  id: ID;
  name: string;
  priceMonthly: number; // EGP
  durationMonths: number;
  description: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
  /** Hidden packages stay on existing members but are not sold anymore. */
  active: boolean;
  maxFreezeDays: number;
  ptSessionsIncluded: number;
  /** true = placeholder content, not confirmed by T40 */
  demo?: boolean;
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
  /** true = sample coach (name, role, bio and photo are placeholders until T40 provides its team). */
  demo?: boolean;
  ptPricePerSession: number;
  /** Illustrative stock photo from /public/images (not the real coach). */
  photo?: string;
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
  demo?: boolean;
  /** Illustrative stock photo from /public/images. */
  image?: string;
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
  /** Member app settings (optional: older saved states have none, defaults apply). */
  preferences?: MemberPreferences;
}

export interface MemberPreferences {
  classReminders: boolean;
  offers: boolean;
  announcements: boolean;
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
  kind?: "trial" | "contact" | "pt";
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

/** One-to-one personal training booking. */
export interface PTBooking {
  id: ID;
  memberId: ID;
  trainerId: ID;
  startsAt: ISODate;
  durationMin: number;
  focus: string;
  status: "requested" | "confirmed" | "completed" | "cancelled";
  createdAt: ISODate;
}

/** Renewal or freeze request sent from the member app, reviewed in the dashboard. */
export interface MembershipRequest {
  id: ID;
  memberId: ID;
  type: "renewal" | "freeze";
  planId?: ID; // renewal: plan to renew on
  freezeFrom?: ISODate;
  freezeDays?: number;
  reason?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: ISODate;
  reviewedBy?: ID; // employee id
  reviewedAt?: ISODate;
}

/** Online membership registration from the website, confirmed by the front desk. */
export interface Registration {
  id: ID;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: "male" | "female";
  planId: ID;
  startDate: ISODate;
  paymentPreference: "pay-at-gym" | "online";
  /** Online payments are simulated in the demo: no gateway, no card details. */
  payment?: { method: "card" | "instapay" | "vodafone-cash"; amount: number; reference: string; paidAt: ISODate };
  status: "pending" | "approved" | "rejected";
  createdAt: ISODate;
  memberId?: ID; // set when approved
}

export type Permission =
  | "dashboard.view"
  | "members.view"
  | "members.edit"
  | "checkins.manage"
  | "classes.manage"
  | "pt.manage"
  | "leads.manage"
  | "requests.review"
  | "payments.view"
  | "payments.record"
  | "packages.manage"
  | "marketing.manage"
  | "reports.view"
  | "staff.manage";

export interface Role {
  id: ID;
  name: string;
  description: string;
  permissions: Permission[];
  system?: boolean; // built-in roles cannot be deleted
}

export interface Employee {
  id: ID;
  name: string;
  email: string;
  phone: string;
  roleId: ID;
  trainerId?: ID; // links coaches to their trainer profile
  status: "active" | "inactive";
  joinedAt: ISODate;
  initials: string;
}

/* ---------------------------------------------------------------------------
 * Training: exercise library, routines, trainer plans and workout logs
 * ------------------------------------------------------------------------- */

export type MuscleGroup = "Legs" | "Glutes" | "Chest" | "Back" | "Shoulders" | "Arms" | "Core" | "Full body" | "Cardio";
export type Equipment = "Barbell" | "Dumbbell" | "Machine" | "Cable" | "Kettlebell" | "Bodyweight";

/** How a set is measured: weight × reps, reps only (optional added weight), or seconds. */
export type ExerciseKind = "weight" | "bodyweight" | "time";

export interface Exercise {
  id: ID;
  name: string;
  muscle: MuscleGroup;
  secondary?: MuscleGroup[];
  equipment: Equipment;
  kind: ExerciseKind;
  cues: string[];
}

export interface RoutineExercise {
  exerciseId: ID;
  sets: number;
  reps: string; // target, e.g. "8" or "8-10" (seconds for timed exercises)
  restSec: number;
  note?: string;
}

/** A reusable workout. Members build their own; trainers assign them inside a plan. */
export interface Routine {
  id: ID;
  memberId: ID;
  name: string;
  focus?: string;
  source: "member" | "trainer";
  trainerId?: ID;
  planId?: ID;
  exercises: RoutineExercise[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

/** A trainer-assigned program, made of routines. */
export interface TrainingPlan {
  id: ID;
  memberId: ID;
  trainerId: ID;
  title: string;
  goal: string;
  weeks: number;
  startsAt: ISODate;
  note?: string;
  status: "active" | "completed";
}

export interface LoggedSet {
  reps: number | null; // seconds for timed exercises
  weight: number | null; // kg; null = bodyweight
  done: boolean;
}

export interface LoggedExercise {
  exerciseId: ID;
  restSec: number;
  target?: string;
  sets: LoggedSet[];
}

export interface WorkoutLog {
  id: ID;
  memberId: ID;
  name: string;
  routineId?: ID;
  planId?: ID;
  startedAt: ISODate;
  finishedAt?: ISODate;
  exercises: LoggedExercise[];
  note?: string;
  /** Shared with the member's trainer (visible in the dashboard). */
  shared: boolean;
  review?: { trainerId: ID; comment: string; at: ISODate };
  /** Exercise ids where this session set a personal record. */
  prs?: ID[];
}

/** The workout in progress in the member app, with its rest timer. */
export interface ActiveWorkout {
  log: WorkoutLog;
  rest?: { endsAt: ISODate; seconds: number; exerciseId: ID };
}

/** Everything persisted in localStorage. */
export interface DemoState {
  version: number;
  currentMemberId: ID; // who is "logged in" to the member app
  currentEmployeeId: ID; // who is "logged in" to the dashboard (drives permissions)
  plans: MembershipPlan[];
  members: Member[];
  ptBookings: PTBooking[];
  requests: MembershipRequest[];
  registrations: Registration[];
  roles: Role[];
  employees: Employee[];
  sessions: ClassSession[];
  bookings: Booking[];
  checkIns: CheckIn[];
  payments: Payment[];
  leads: Lead[];
  announcements: Announcement[];
  offers: Offer[];
  routines: Routine[];
  trainingPlans: TrainingPlan[];
  workoutLogs: WorkoutLog[];
  activeWorkout: ActiveWorkout | null;
  /** Member app: notifications created before this time count as read. */
  notificationsReadAt?: ISODate;
  /** Coach app: which coach is "logged in" (defaults to Coach Lina, the demo member's coach). */
  currentTrainerId?: ID;
}
