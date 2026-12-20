import type { Permission } from "@/types";

/**
 * Single source of truth for every route in the platform.
 * `built: false` marks pages that are planned but not built yet
 * (see docs/PAGE-STRUCTURE.md). Navigation reads from here.
 */

export interface NavItem {
  href: string;
  label: string;
  icon: string; // lucide-react icon name, registered in components/ui/Icon.tsx
  built: boolean;
  /** Dashboard only: the permission needed to see this page. */
  permission?: Permission;
  /** Member app only: shown in the bottom tab bar. */
  tab?: boolean;
}

export const siteNav: NavItem[] = [
  { href: "/", label: "Home", icon: "Home", built: true },
  { href: "/about", label: "About", icon: "Info", built: false },
  { href: "/classes", label: "Classes", icon: "CalendarDays", built: false },
  { href: "/trainers", label: "Coaches", icon: "Users", built: false },
  { href: "/membership", label: "Membership", icon: "BadgeCheck", built: false },
  { href: "/offers", label: "Offers", icon: "Tag", built: false },
  { href: "/contact", label: "Contact", icon: "MapPin", built: false },
];

/** Website conversion flows (linked from buttons, not the menu). */
export const siteFlows: NavItem[] = [
  { href: "/free-trial", label: "Book a free trial", icon: "CalendarPlus", built: false },
  { href: "/join", label: "Join online", icon: "UserPlus", built: false },
];

export const appNav: NavItem[] = [
  { href: "/app", label: "Home", icon: "Home", built: true, tab: true },
  // One tab for the timetable, booking and "my bookings" (upcoming + previous)
  { href: "/app/classes", label: "Classes", icon: "CalendarDays", built: false, tab: true },
  { href: "/app/training", label: "Training", icon: "Dumbbell", built: true, tab: true },
  { href: "/app/check-in", label: "Check in", icon: "QrCode", built: false, tab: true },
  { href: "/app/profile", label: "Profile", icon: "User", built: false, tab: true },
  { href: "/app/membership", label: "Membership", icon: "BadgeCheck", built: false },
  { href: "/app/personal-training", label: "Personal training", icon: "UserCheck", built: false },
  { href: "/app/payments", label: "Payments", icon: "Wallet", built: false },
  { href: "/app/offers", label: "Member offers", icon: "Tag", built: false },
  { href: "/app/notifications", label: "Notifications", icon: "Bell", built: false },
];

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard", built: true, permission: "dashboard.view" },
  { href: "/admin/members", label: "Members", icon: "Users", built: false, permission: "members.view" },
  { href: "/admin/requests", label: "Requests", icon: "ClipboardCheck", built: false, permission: "requests.review" },
  { href: "/admin/check-ins", label: "Check-ins", icon: "ScanLine", built: false, permission: "checkins.manage" },
  { href: "/admin/classes", label: "Classes", icon: "CalendarDays", built: false, permission: "classes.manage" },
  { href: "/admin/personal-training", label: "Personal training", icon: "UserCheck", built: false, permission: "pt.manage" },
  { href: "/admin/training", label: "Training plans", icon: "Dumbbell", built: true, permission: "pt.manage" },
  { href: "/admin/leads", label: "Leads", icon: "Inbox", built: false, permission: "leads.manage" },
  { href: "/admin/payments", label: "Payments", icon: "Wallet", built: false, permission: "payments.view" },
  { href: "/admin/packages", label: "Packages", icon: "Package", built: false, permission: "packages.manage" },
  { href: "/admin/trainers", label: "Trainers", icon: "Dumbbell", built: false, permission: "classes.manage" },
  { href: "/admin/marketing", label: "Offers & news", icon: "Megaphone", built: false, permission: "marketing.manage" },
  { href: "/admin/reports", label: "Reports", icon: "BarChart3", built: false, permission: "reports.view" },
  { href: "/admin/staff", label: "Staff & roles", icon: "ShieldCheck", built: false, permission: "staff.manage" },
];
