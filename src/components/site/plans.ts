import type { MembershipPlan } from "@/types";

/** Plan capabilities derived from the package data (packages are editable in the dashboard). */
export const planIncludesClasses = (p: MembershipPlan) => p.features.some((f) => /class|hybrid/i.test(f));
export const planTotal = (p: MembershipPlan) => p.priceMonthly * p.durationMonths;
export const planPeriod = (p: MembershipPlan) => (p.durationMonths === 1 ? "month" : `${p.durationMonths} months`);
