import { weeklyTimetable } from "@/data/gym";

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function to12h(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Weekly schedule for a class, e.g. "Sun · Tue · Thu" + "5:00 PM", from the shared timetable. */
export function scheduleFor(classId: string) {
  const slots = weeklyTimetable.filter((t) => t.classId === classId).sort((a, b) => a.weekday - b.weekday);
  const times = [...new Set(slots.map((t) => t.time))];
  return {
    days: slots.map((t) => DAY_NAMES[t.weekday]).join(" · "),
    time: times.length === 1 ? to12h(times[0]) : slots.map((t) => `${DAY_NAMES[t.weekday]} ${to12h(t.time)}`).join(" · "),
    single: times.length === 1,
  };
}

/** WhatsApp click-to-chat link with a prefilled message. */
export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
