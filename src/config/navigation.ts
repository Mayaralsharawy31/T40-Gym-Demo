/**
 * Single source of truth for every route in the platform.
 * `built: false` marks pages that are planned but not built yet
 * (see docs/PAGE-STRUCTURE.md). Navigation reads from here.
 */

export interface NavItem {
  href: string;
  label: string;
  icon: string; // lucide-react icon name
  built: boolean;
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

export const appNav: NavItem[] = [
  { href: "/app", label: "Home", icon: "Home", built: true },
  { href: "/app/classes", label: "Book", icon: "CalendarPlus", built: false },
  { href: "/app/check-in", label: "Check in", icon: "QrCode", built: false },
  { href: "/app/progress", label: "Progress", icon: "Activity", built: false },
  { href: "/app/profile", label: "Profile", icon: "User", built: false },
];

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard", built: true },
  { href: "/admin/members", label: "Members", icon: "Users", built: false },
  { href: "/admin/check-ins", label: "Check-ins", icon: "ScanLine", built: false },
  { href: "/admin/classes", label: "Classes", icon: "CalendarDays", built: false },
  { href: "/admin/leads", label: "Leads", icon: "Inbox", built: false },
  { href: "/admin/payments", label: "Payments", icon: "Wallet", built: false },
  { href: "/admin/trainers", label: "Trainers", icon: "Dumbbell", built: false },
  { href: "/admin/marketing", label: "Offers & news", icon: "Megaphone", built: false },
  { href: "/admin/reports", label: "Reports", icon: "BarChart3", built: false },
];
