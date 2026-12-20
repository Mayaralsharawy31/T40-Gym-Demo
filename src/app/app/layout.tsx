import type { Metadata } from "next";
import { AppTabBar } from "./AppTabBar";

export const metadata: Metadata = { title: "Member app" };

/**
 * Member app shell. Full-screen on phones; on a laptop it renders inside a
 * phone frame. The page itself scrolls (no inner scroll box) and the tab bar
 * is sticky, so scrolling feels natural in both cases.
 */
export default function MemberAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-ink-950 md:bg-industrial md:py-10">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-ink-900 md:min-h-[860px] md:overflow-clip md:rounded-[3rem] md:border-[10px] md:border-ink-600 md:shadow-[0_40px_120px_-20px_rgb(47_107_255/0.35)]">
        <div className="flex-1">{children}</div>
        <AppTabBar />
      </div>
    </div>
  );
}
