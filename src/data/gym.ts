import type { GymInfo, MembershipPlan, Trainer, GymClass } from "@/types";

/**
 * Static catalog data: things the gym owns and rarely changes.
 * Facts marked "from Instagram" come from @t40_gym; everything else is
 * realistic placeholder content to confirm with the client.
 */

export const gym: GymInfo = {
  name: "T40 Gym & Fitness Arena",
  shortName: "T40",
  tagline: "Accentuate your uniqueness", // from Instagram bio
  motto: "Premium Quality. Close Community. Unmatched Experience.", // from Instagram post
  address: {
    line1: "5 Abo El Ela Street",
    line2: "In front of the British School (BSA)",
    area: "Kafr Abdou",
    city: "Alexandria",
  },
  mapsUrl: "https://maps.app.goo.gl/D7cYm3dHpvLYoWeB7",
  phone: "+20 100 000 0040", // placeholder
  whatsapp: "+20 100 000 0040", // placeholder
  email: "hello@t40gym.com", // placeholder
  instagram: "https://www.instagram.com/t40_gym",
  hours: [
    { days: "Sat – Thu", open: "06:00", close: "00:00" },
    { days: "Friday", open: "12:00", close: "22:00" },
  ],
  stats: [
    { label: "Instagram community", value: "13.8K" },
    { label: "Weekly classes", value: "30+" },
    { label: "Certified coaches", value: "8" },
    { label: "Open daily", value: "18h" },
  ],
  amenities: [
    { id: "a1", title: "Open Gym", description: "Premium strength and cardio floor with the latest machines.", icon: "Dumbbell" },
    { id: "a2", title: "Group Classes", description: "Hybrid X, Sculpt Pilates, HIIT and more, every week.", icon: "Users" },
    { id: "a3", title: "Personal Training", description: "One-to-one coaching with a tailored program.", icon: "UserCheck" },
    { id: "a4", title: "Nutrition Clinic", description: "In-house clinic. T40 members enjoy 20% off.", icon: "Apple" },
    { id: "a5", title: "Body Assessment", description: "InBody scans and progress check-ins every month.", icon: "Activity" },
    { id: "a6", title: "Recovery Lounge", description: "Stretching zone and lounge to reset after training.", icon: "Sofa" },
  ],
};

export const plans: MembershipPlan[] = [
  {
    id: "plan-open",
    name: "Open Gym",
    priceMonthly: 1500,
    durationMonths: 1,
    description: "Full access to the training floor and all equipment.",
    features: ["Unlimited open gym access", "Locker & towel service", "Monthly InBody scan", "Member app access"],
  },
  {
    id: "plan-hybrid",
    name: "Hybrid",
    priceMonthly: 2200,
    durationMonths: 1,
    description: "Open gym plus unlimited group classes.",
    features: ["Everything in Open Gym", "Unlimited group classes", "Priority class booking", "20% off Nutrition Clinic"],
    highlighted: true,
    badge: "Most popular",
  },
  {
    id: "plan-elite",
    name: "Elite PT",
    priceMonthly: 4800,
    durationMonths: 1,
    description: "Hybrid membership with dedicated personal training.",
    features: ["Everything in Hybrid", "12 PT sessions / month", "Custom workout & meal plan", "Weekly progress review"],
  },
];

export const trainers: Trainer[] = [
  { id: "tr-omar", name: "Coach Omar", role: "Head Coach · Hybrid X", specialties: ["Hybrid training", "Strength", "Conditioning"], bio: "Leads the Hybrid X program, blending strength and conditioning into high-energy sessions.", yearsExperience: 8, rating: 4.9, initials: "OM", accent: "blue" },
  { id: "tr-farah", name: "Coach Farah", role: "Coach · Hybrid X & Pilates", specialties: ["Pilates", "Core", "Mobility"], bio: "Co-leads Hybrid X and runs Sculpt Pilates with a focus on form and control.", yearsExperience: 6, rating: 4.9, initials: "FA", accent: "white" },
  { id: "tr-karim", name: "Coach Karim", role: "Strength & Hypertrophy", specialties: ["Bodybuilding", "Powerlifting"], bio: "Competitive physique athlete who builds structured hypertrophy programs.", yearsExperience: 10, rating: 4.8, initials: "KA", accent: "steel" },
  { id: "tr-nour", name: "Coach Nour", role: "HIIT & Cardio", specialties: ["HIIT", "Fat loss", "Endurance"], bio: "Brings the energy to every HIIT session and treadmill challenge.", yearsExperience: 5, rating: 4.7, initials: "NO", accent: "blue" },
  { id: "tr-youssef", name: "Coach Youssef", role: "Boxing & Functional", specialties: ["Boxing", "Functional training"], bio: "Former amateur boxer focused on footwork, power and conditioning.", yearsExperience: 7, rating: 4.8, initials: "YO", accent: "steel" },
  { id: "tr-salma", name: "Coach Salma", role: "Mobility & Women's Training", specialties: ["Mobility", "Glutes", "Postnatal"], bio: "Designs safe, progressive programs for women at every stage.", yearsExperience: 6, rating: 4.9, initials: "SA", accent: "white" },
];

export const classes: GymClass[] = [
  { id: "cls-hybridx", name: "Hybrid X", category: "HIIT", description: "T40's signature class: strength meets conditioning.", durationMin: 60, intensity: "High", trainerIds: ["tr-omar", "tr-farah"] },
  { id: "cls-pilates", name: "Sculpt Pilates", category: "Pilates", description: "Mat-based pilates to build core strength and control.", durationMin: 50, intensity: "Medium", trainerIds: ["tr-farah", "tr-salma"] },
  { id: "cls-strength", name: "Strength Lab", category: "Strength", description: "Coached barbell and dumbbell strength session.", durationMin: 60, intensity: "Medium", trainerIds: ["tr-karim"] },
  { id: "cls-hiit", name: "HIIT Burn", category: "Cardio", description: "Fast intervals on treadmills, bikes and the floor.", durationMin: 45, intensity: "High", trainerIds: ["tr-nour"] },
  { id: "cls-boxing", name: "Box Fit", category: "Boxing", description: "Pads, bags and conditioning rounds.", durationMin: 50, intensity: "High", trainerIds: ["tr-youssef"] },
  { id: "cls-mobility", name: "Mobility Flow", category: "Mobility", description: "Stretch, release and recover.", durationMin: 40, intensity: "Low", trainerIds: ["tr-salma"] },
];

/**
 * Weekly timetable template. Seed sessions are generated from this for the
 * current and next week, so the demo always shows upcoming classes.
 * Hybrid X on Sun/Tue/Thu at 5 PM is from Instagram.
 */
export const weeklyTimetable: { classId: string; trainerId: string; weekday: number; time: string; capacity: number; room: string }[] = [
  { classId: "cls-hybridx", trainerId: "tr-omar", weekday: 0, time: "17:00", capacity: 16, room: "Studio A" },
  { classId: "cls-hybridx", trainerId: "tr-farah", weekday: 2, time: "17:00", capacity: 16, room: "Studio A" },
  { classId: "cls-hybridx", trainerId: "tr-omar", weekday: 4, time: "17:00", capacity: 16, room: "Studio A" },
  { classId: "cls-pilates", trainerId: "tr-farah", weekday: 1, time: "10:00", capacity: 12, room: "Studio B" },
  { classId: "cls-pilates", trainerId: "tr-salma", weekday: 3, time: "19:00", capacity: 12, room: "Studio B" },
  { classId: "cls-pilates", trainerId: "tr-farah", weekday: 6, time: "11:00", capacity: 12, room: "Studio B" },
  { classId: "cls-strength", trainerId: "tr-karim", weekday: 1, time: "19:00", capacity: 10, room: "Strength Zone" },
  { classId: "cls-strength", trainerId: "tr-karim", weekday: 3, time: "08:00", capacity: 10, room: "Strength Zone" },
  { classId: "cls-hiit", trainerId: "tr-nour", weekday: 0, time: "08:00", capacity: 14, room: "Cardio Deck" },
  { classId: "cls-hiit", trainerId: "tr-nour", weekday: 2, time: "20:00", capacity: 14, room: "Cardio Deck" },
  { classId: "cls-hiit", trainerId: "tr-nour", weekday: 6, time: "18:00", capacity: 14, room: "Cardio Deck" },
  { classId: "cls-boxing", trainerId: "tr-youssef", weekday: 1, time: "20:30", capacity: 12, room: "Studio A" },
  { classId: "cls-boxing", trainerId: "tr-youssef", weekday: 4, time: "20:00", capacity: 12, room: "Studio A" },
  { classId: "cls-mobility", trainerId: "tr-salma", weekday: 5, time: "13:00", capacity: 15, room: "Studio B" },
  { classId: "cls-mobility", trainerId: "tr-salma", weekday: 3, time: "09:30", capacity: 15, room: "Studio B" },
];
