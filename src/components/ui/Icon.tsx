import {
  Activity, Apple, BadgeCheck, BarChart3, CalendarDays, CalendarPlus, Circle, Dumbbell, Home, Inbox, Info,
  LayoutDashboard, MapPin, Megaphone, QrCode, ScanLine, Sofa, Tag, User, UserCheck, Users, Wallet,
  type LucideIcon, type LucideProps,
} from "lucide-react";

/**
 * Icons referenced by name from data/config files (amenities, navigation).
 * Add an icon here when a data file needs a new one. In components,
 * import icons from lucide-react directly instead.
 */
const registry: Record<string, LucideIcon> = {
  Activity, Apple, BadgeCheck, BarChart3, CalendarDays, CalendarPlus, Dumbbell, Home, Inbox, Info,
  LayoutDashboard, MapPin, Megaphone, QrCode, ScanLine, Sofa, Tag, User, UserCheck, Users, Wallet,
};

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = registry[name] ?? Circle;
  return <Cmp {...props} />;
}
