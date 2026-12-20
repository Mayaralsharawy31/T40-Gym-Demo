import {
  Activity, Apple, BadgeCheck, BarChart3, Bell, CalendarDays, CalendarPlus, Circle, ClipboardCheck, Dumbbell, Home, Inbox, Info,
  LayoutDashboard, MapPin, Megaphone, Package, QrCode, ScanLine, ShieldCheck, Sofa, Tag, User, UserCheck, UserPlus, Users, Wallet,
  type LucideIcon, type LucideProps,
} from "lucide-react";

/**
 * Icons referenced by name from data/config files (amenities, navigation).
 * Add an icon here when a data file needs a new one. In components,
 * import icons from lucide-react directly instead.
 */
const registry: Record<string, LucideIcon> = {
  Activity, Apple, BadgeCheck, BarChart3, Bell, CalendarDays, CalendarPlus, ClipboardCheck, Dumbbell, Home, Inbox, Info,
  LayoutDashboard, MapPin, Megaphone, Package, QrCode, ScanLine, ShieldCheck, Sofa, Tag, User, UserCheck, UserPlus, Users, Wallet,
};

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = registry[name] ?? Circle;
  return <Cmp {...props} />;
}
