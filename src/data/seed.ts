import type { Booking, CheckIn, ClassSession, DemoState, Employee, Lead, Member, MembershipRequest, Payment, PTBooking, Registration, Role } from "@/types";
import { seedPlans as plans, trainers, weeklyTimetable } from "./gym";
import { createTrainingSeed } from "./seed-training";

/**
 * Builds the initial demo state. Dates are generated relative to "now", so the
 * demo always looks current whenever it is presented. A seeded random
 * generator keeps the numbers identical across resets.
 */

export const DEMO_STATE_VERSION = 10;
export const DEMO_MEMBER_ID = "mem-001";
export const DEMO_EMPLOYEE_ID = "emp-owner";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const DAY = 86_400_000;

function at(base: Date, dayOffset: number, time = "09:00"): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(base.getTime() + dayOffset * DAY);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

const FIRST = ["Ahmed", "Mariam", "Youssef", "Nada", "Omar", "Salma", "Hassan", "Farida", "Karim", "Laila", "Mostafa", "Hana", "Ali", "Jana", "Seif", "Malak", "Tarek", "Rana", "Ziad", "Dina", "Adham", "Habiba", "Marwan", "Yasmin"];
const LAST = ["Hassan", "Fathy", "Ibrahim", "El Sayed", "Mahmoud", "Nabil", "Adel", "Samir", "Khaled", "Mansour", "Ragab", "Saad"];
const GOALS = ["Lose fat", "Build muscle", "Improve endurance", "Get stronger", "Improve mobility", "Stay consistent"];

function buildMembers(now: Date, rand: () => number): Member[] {
  const members: Member[] = [
    {
      id: DEMO_MEMBER_ID,
      firstName: "Nour",
      lastName: "Adel",
      email: "nour.adel@example.com",
      phone: "+20 101 234 5678",
      gender: "female",
      joinedAt: at(now, -210),
      planId: "plan-hybrid",
      status: "active",
      membershipEndsAt: at(now, 18),
      trainerId: "tr-lina",
      goals: ["Build muscle", "Improve mobility"],
      stats: { weightKg: 61.4, bodyFatPct: 23.1, streakDays: 9, totalVisits: 124 },
    },
  ];

  for (let i = 2; i <= 160; i++) {
    const female = i % 2 === 0;
    const first = FIRST[(i * 7) % FIRST.length];
    const last = LAST[(i * 5) % LAST.length];
    const r = rand();
    const status: Member["status"] = r < 0.78 ? "active" : r < 0.86 ? "frozen" : r < 0.95 ? "expired" : "pending";
    const joinedDaysAgo = Math.floor(rand() * 400) + 5;
    const endsIn = status === "expired" ? -Math.floor(rand() * 30) - 1 : Math.floor(rand() * 60) + 1;
    members.push({
      id: `mem-${String(i).padStart(3, "0")}`,
      firstName: first,
      lastName: last,
      email: `${first}.${last}`.toLowerCase().replace(/\s/g, "") + `${i}@example.com`,
      phone: `+20 1${Math.floor(rand() * 3)}${String(Math.floor(rand() * 1e8)).padStart(8, "0")}`,
      gender: female ? "female" : "male",
      joinedAt: at(now, -joinedDaysAgo),
      planId: plans.filter((p) => p.active)[Math.floor(rand() * 3)].id,
      status,
      membershipEndsAt: at(now, endsIn),
      trainerId: rand() < 0.35 ? ["tr-adam", "tr-lina", "tr-karim", "tr-nour", "tr-salma"][Math.floor(rand() * 5)] : undefined,
      goals: [GOALS[Math.floor(rand() * GOALS.length)]],
      stats: {
        weightKg: Math.round((female ? 55 : 72) + rand() * 25),
        bodyFatPct: Math.round((female ? 20 : 12) + rand() * 12),
        streakDays: Math.floor(rand() * 20),
        totalVisits: Math.floor(rand() * 200),
      },
    });
  }
  return members;
}

/** Sessions for last week, this week and next week from the timetable. */
function buildSessions(now: Date): ClassSession[] {
  const startOfWeek = new Date(now);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

  const sessions: ClassSession[] = [];
  for (let week = -1; week <= 1; week++) {
    for (const slot of weeklyTimetable) {
      const dayOffset = week * 7 + slot.weekday;
      const [h, m] = slot.time.split(":").map(Number);
      const d = new Date(startOfWeek.getTime() + dayOffset * DAY);
      d.setHours(h, m, 0, 0);
      sessions.push({
        id: `ses-${slot.classId.replace("cls-", "")}-${d.toISOString().slice(0, 13)}`,
        classId: slot.classId,
        trainerId: slot.trainerId,
        startsAt: d.toISOString(),
        capacity: slot.capacity,
        room: slot.room,
      });
    }
  }
  return sessions.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

function buildBookings(now: Date, members: Member[], sessions: ClassSession[], rand: () => number): Booking[] {
  const bookings: Booking[] = [];
  let n = 1;
  const active = members.filter((m) => m.status === "active");
  for (const s of sessions) {
    const past = new Date(s.startsAt) < now;
    const fill = Math.floor(s.capacity * (0.4 + rand() * 0.55));
    const picked = [...active].sort(() => rand() - 0.5).slice(0, fill);
    for (const m of picked) {
      if (m.id === DEMO_MEMBER_ID) continue; // demo member gets hand-picked bookings below
      bookings.push({
        id: `bk-${n++}`,
        memberId: m.id,
        sessionId: s.id,
        status: past ? (rand() < 0.88 ? "attended" : "no-show") : "booked",
        createdAt: new Date(new Date(s.startsAt).getTime() - 2 * DAY).toISOString(),
      });
    }
  }
  // The demo member: a couple of past Hybrid X / Pilates classes and one upcoming.
  const mine = sessions.filter((s) => s.classId === "cls-hybridx" || s.classId === "cls-pilates");
  const pastMine = mine.filter((s) => new Date(s.startsAt) < now).slice(-3);
  const nextMine = mine.find((s) => new Date(s.startsAt) > now);
  for (const s of pastMine) bookings.push({ id: `bk-${n++}`, memberId: DEMO_MEMBER_ID, sessionId: s.id, status: "attended", createdAt: at(now, -10) });
  if (nextMine) bookings.push({ id: `bk-${n++}`, memberId: DEMO_MEMBER_ID, sessionId: nextMine.id, status: "booked", createdAt: at(now, -1) });
  return bookings;
}

function buildCheckIns(now: Date, members: Member[], rand: () => number): CheckIn[] {
  const checkIns: CheckIn[] = [];
  let n = 1;
  const active = members.filter((m) => m.status === "active");
  for (let d = -29; d <= 0; d++) {
    const count = d === 0 ? 46 : 90 + Math.floor(rand() * 50);
    for (let i = 0; i < count; i++) {
      const m = active[Math.floor(rand() * active.length)];
      const hour = 6 + Math.floor(rand() * 16);
      const t = at(now, d, `${String(hour).padStart(2, "0")}:${String(Math.floor(rand() * 60)).padStart(2, "0")}`);
      if (new Date(t) > now) continue;
      checkIns.push({ id: `ci-${n++}`, memberId: m.id, at: t, method: rand() < 0.7 ? "qr" : "front-desk" });
    }
  }
  // The demo member trains 4-5 times a week, so the weekly attendance preview looks real.
  for (let d = -29; d <= 0; d++) {
    const day = new Date(now.getTime() + d * DAY).getDay();
    if (day === 5 || (day === 3 && d % 2 === 0)) continue; // rest on Fridays, some Wednesdays
    const t = at(now, d, d === 0 ? "07:10" : "18:30");
    if (new Date(t) > now) continue;
    checkIns.push({ id: `ci-${n++}`, memberId: DEMO_MEMBER_ID, at: t, method: "qr" });
  }
  return checkIns.sort((a, b) => b.at.localeCompare(a.at));
}

function buildPayments(now: Date, members: Member[], rand: () => number): Payment[] {
  const methods: Payment["method"][] = ["cash", "card", "instapay", "vodafone-cash"];
  const payments: Payment[] = [];
  let n = 1;
  for (const m of members) {
    const plan = plans.find((p) => p.id === m.planId)!;
    for (let month = 0; month < 3; month++) {
      const daysAgo = month * 30 + Math.floor(rand() * 28);
      payments.push({
        id: `pay-${n++}`,
        memberId: m.id,
        amount: plan.priceMonthly,
        method: methods[Math.floor(rand() * methods.length)],
        description: `${plan.name} membership`,
        paidAt: at(now, -daysAgo, "12:00"),
        status: m.status === "pending" && month === 0 ? "pending" : "paid",
      });
    }
  }
  return payments.sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

function buildLeads(now: Date): Lead[] {
  return [
    { id: "lead-1", name: "Mohamed Samy", phone: "+20 122 555 0101", interest: "Free trial · Open Gym", source: "website", kind: "trial", status: "new", preferredDate: at(now, 1, "19:00"), createdAt: at(now, 0, "08:15") },
    { id: "lead-2", name: "Reem Hosny", phone: "+20 111 555 0144", email: "reem@example.com", interest: "Sculpt Pilates", source: "instagram", status: "contacted", createdAt: at(now, -1, "19:40") },
    { id: "lead-3", name: "Amr Galal", phone: "+20 100 555 0177", interest: "Personal training", source: "referral", status: "trial-booked", createdAt: at(now, -2, "13:05"), preferredDate: at(now, 1, "18:00") },
    { id: "lead-4", name: "Sara Mounir", phone: "+20 127 555 0190", interest: "New member offer", source: "instagram", status: "new", createdAt: at(now, -2, "10:30") },
    { id: "lead-5", name: "Khaled Fouad", phone: "+20 106 555 0122", interest: "Hybrid X", source: "walk-in", status: "converted", createdAt: at(now, -6, "17:20") },
    { id: "lead-6", name: "Mai Ezzat", phone: "+20 115 555 0133", interest: "Nutrition Clinic", source: "website", kind: "contact", status: "lost", createdAt: at(now, -9, "11:00") },
  ];
}

function buildPTBookings(now: Date, members: Member[], rand: () => number): PTBooking[] {
  const focuses = ["Strength technique", "Fat loss", "Mobility", "Hypertrophy", "Conditioning", "Posture"];
  const list: PTBooking[] = [
    { id: "pt-1", memberId: DEMO_MEMBER_ID, trainerId: "tr-lina", startsAt: at(now, -6, "18:00"), durationMin: 60, focus: "Glutes & core", status: "completed", createdAt: at(now, -9) },
    { id: "pt-2", memberId: DEMO_MEMBER_ID, trainerId: "tr-lina", startsAt: at(now, -2, "18:00"), durationMin: 60, focus: "Lower body strength", status: "completed", createdAt: at(now, -5) },
    { id: "pt-3", memberId: DEMO_MEMBER_ID, trainerId: "tr-lina", startsAt: at(now, 2, "18:00"), durationMin: 60, focus: "Upper body", status: "confirmed", createdAt: at(now, -1) },
  ];
  const withTrainer = members.filter((m) => m.trainerId && m.id !== DEMO_MEMBER_ID);
  let n = 4;
  for (let d = -7; d <= 7; d++) {
    const count = 3 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const m = withTrainer[Math.floor(rand() * withTrainer.length)];
      const hour = 7 + Math.floor(rand() * 14);
      const past = d < 0;
      list.push({
        id: `pt-${n++}`,
        memberId: m.id,
        trainerId: m.trainerId!,
        startsAt: at(now, d, `${String(hour).padStart(2, "0")}:00`),
        durationMin: rand() < 0.8 ? 60 : 45,
        focus: focuses[Math.floor(rand() * focuses.length)],
        status: past ? (rand() < 0.9 ? "completed" : "cancelled") : rand() < 0.2 ? "requested" : "confirmed",
        createdAt: at(now, d - 3),
      });
    }
  }
  return list.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

function buildRequests(now: Date): MembershipRequest[] {
  return [
    { id: "req-1", memberId: "mem-004", type: "freeze", freezeFrom: at(now, 2), freezeDays: 10, reason: "Travelling for work", status: "pending", createdAt: at(now, 0, "07:30") },
    { id: "req-2", memberId: "mem-011", type: "renewal", planId: "plan-hybrid", status: "pending", createdAt: at(now, -1, "21:10") },
    { id: "req-3", memberId: "mem-023", type: "renewal", planId: "plan-elite", status: "pending", createdAt: at(now, -1, "16:45") },
    { id: "req-4", memberId: "mem-008", type: "freeze", freezeFrom: at(now, -5), freezeDays: 7, reason: "Minor injury", status: "approved", createdAt: at(now, -6), reviewedBy: "emp-manager", reviewedAt: at(now, -6, "12:00") },
    { id: "req-5", memberId: "mem-031", type: "renewal", planId: "plan-open", status: "approved", createdAt: at(now, -8), reviewedBy: "emp-desk-1", reviewedAt: at(now, -8, "15:00") },
  ];
}

function buildRegistrations(now: Date): Registration[] {
  return [
    { id: "reg-1", firstName: "Omar", lastName: "Shawky", email: "omar.shawky@example.com", phone: "+20 120 555 0188", gender: "male", planId: "plan-hybrid", startDate: at(now, 1), paymentPreference: "pay-at-gym", status: "pending", createdAt: at(now, 0, "09:20") },
    { id: "reg-2", firstName: "Lina", lastName: "Abdallah", email: "lina.a@example.com", phone: "+20 109 555 0166", gender: "female", planId: "plan-open", startDate: at(now, 3), paymentPreference: "online", status: "pending", createdAt: at(now, -1, "22:05") },
  ];
}

export const seedRoles: Role[] = [
  { id: "role-owner", name: "Owner", description: "Full access to everything, including staff and permissions.", system: true, permissions: ["dashboard.view", "members.view", "members.edit", "checkins.manage", "classes.manage", "pt.manage", "leads.manage", "requests.review", "payments.view", "payments.record", "packages.manage", "marketing.manage", "reports.view", "staff.manage"] },
  { id: "role-manager", name: "Gym Manager", description: "Runs daily operations, approves requests and manages packages.", system: true, permissions: ["dashboard.view", "members.view", "members.edit", "checkins.manage", "classes.manage", "pt.manage", "leads.manage", "requests.review", "payments.view", "payments.record", "packages.manage", "marketing.manage", "reports.view"] },
  { id: "role-desk", name: "Front Desk", description: "Check-ins, new members, leads and payments at the desk.", system: true, permissions: ["dashboard.view", "members.view", "members.edit", "checkins.manage", "leads.manage", "payments.record"] },
  { id: "role-coach", name: "Coach", description: "Sees their classes, PT sessions and assigned members.", system: true, permissions: ["dashboard.view", "members.view", "classes.manage", "pt.manage"] },
  { id: "role-accountant", name: "Accountant", description: "Payments and financial reports only.", permissions: ["dashboard.view", "payments.view", "reports.view"] },
];

function buildEmployees(now: Date): Employee[] {
  const coaches: Employee[] = trainers.map((t, i) => ({
    id: `emp-${t.id.replace("tr-", "")}`,
    name: t.name,
    email: `${t.id.replace("tr-", "")}@t40gym.com`,
    phone: `+20 100 555 01${String(10 + i)}`,
    roleId: "role-coach",
    trainerId: t.id,
    status: "active",
    joinedAt: at(now, -400 + i * 30),
    initials: t.initials,
  }));
  return [
    { id: DEMO_EMPLOYEE_ID, name: "Gym Owner", email: "owner@t40gym.com", phone: "+20 100 555 0100", roleId: "role-owner", status: "active", joinedAt: at(now, -700), initials: "GO" },
    { id: "emp-manager", name: "Hany Mostafa", email: "hany@t40gym.com", phone: "+20 100 555 0101", roleId: "role-manager", status: "active", joinedAt: at(now, -600), initials: "HM" },
    { id: "emp-desk-1", name: "Aya Samir", email: "aya@t40gym.com", phone: "+20 100 555 0102", roleId: "role-desk", status: "active", joinedAt: at(now, -300), initials: "AS" },
    { id: "emp-desk-2", name: "Mahmoud Reda", email: "mahmoud@t40gym.com", phone: "+20 100 555 0103", roleId: "role-desk", status: "active", joinedAt: at(now, -120), initials: "MR" },
    { id: "emp-acc", name: "Nermeen Fawzy", email: "nermeen@t40gym.com", phone: "+20 100 555 0104", roleId: "role-accountant", status: "inactive", joinedAt: at(now, -450), initials: "NF" },
    ...coaches,
  ];
}

export function createSeedState(now = new Date()): DemoState {
  const rand = rng(40);
  const members = buildMembers(now, rand);
  const sessions = buildSessions(now);
  return {
    version: DEMO_STATE_VERSION,
    currentMemberId: DEMO_MEMBER_ID,
    currentEmployeeId: DEMO_EMPLOYEE_ID,
    plans: plans.map((p) => ({ ...p })),
    members,
    ptBookings: buildPTBookings(now, members, rand),
    requests: buildRequests(now),
    registrations: buildRegistrations(now),
    roles: seedRoles.map((r) => ({ ...r, permissions: [...r.permissions] })),
    employees: buildEmployees(now),
    sessions,
    bookings: buildBookings(now, members, sessions, rand),
    checkIns: buildCheckIns(now, members, rand),
    payments: buildPayments(now, members, rand),
    leads: buildLeads(now),
    announcements: [
      { id: "an-1", title: "Hybrid X is back this week", body: "Sunday, Tuesday and Thursday at 5:00 PM with Coach Adam & Coach Lina. Book early, spots are limited.", createdAt: at(now, -1), pinned: true },
      { id: "an-2", title: "Cold weather? Stay active.", body: "A little workout can turn your whole day around. Your body will thank you.", createdAt: at(now, -4) },
    ],
    offers: [
      { id: "of-1", title: "New member welcome", description: "Sample offer: first week free when you join online. Placeholder until T40 confirms its offers.", code: "WELCOME", validUntil: at(now, 40), audience: "public" },
      { id: "of-2", title: "Free body assessment", description: "Sample offer: one free InBody scan this month. Show your member QR at reception.", validUntil: at(now, 90), audience: "members" },
      { id: "of-3", title: "Bring a friend", description: "Sample offer: refer a friend and get one week free when they join.", code: "T40FRIEND", validUntil: at(now, 30), audience: "members" },
      { id: "of-4", title: "Student rate", description: "Sample offer: a lower monthly rate for university students with a valid ID.", validUntil: at(now, 120), audience: "public" },
      { id: "of-p1", title: "Healthy café discount", description: "Sample partner offer: a discount on post-workout meals at a nearby café. Partner to be confirmed by T40.", partner: "Partner café (sample)", validUntil: at(now, 60), audience: "members" },
      { id: "of-p2", title: "Sportswear store discount", description: "Sample partner offer: member pricing on training gear. Partner to be confirmed by T40.", partner: "Sportswear store (sample)", validUntil: at(now, 60), audience: "members" },
      { id: "of-p3", title: "Physiotherapy check-up", description: "Sample partner offer: a reduced first assessment at a partner clinic. Partner to be confirmed by T40.", partner: "Physio clinic (sample)", validUntil: at(now, 90), audience: "members" },
    ],
    ...createTrainingSeed(now, members, DEMO_MEMBER_ID, rng(77)),
    activeWorkout: null,
  };
}
