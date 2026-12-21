import type { Metadata } from "next";
import { CoachTabBar } from "./CoachTabBar";

export const metadata: Metadata = { title: "Coach app" };

/**
 * Coach app shell: same light, phone-sized frame as the member app. It reads
 * and writes the same shared store, so attendance, PT decisions, plans and
 * workout reviews show up in the member app and the dashboard.
 */
export default function CoachAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-paper md:bg-ink-950 md:bg-industrial md:py-10">
      <div className="relative mx-auto flex min-h-dvh w-full min-w-0 max-w-[430px] flex-col overflow-x-clip bg-paper text-graphite md:min-h-[860px] md:overflow-clip md:rounded-[3rem] md:border-[10px] md:border-ink-600 md:shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)]">
        <div className="flex-1">{children}</div>
        <CoachTabBar />
      </div>
    </div>
  );
}
