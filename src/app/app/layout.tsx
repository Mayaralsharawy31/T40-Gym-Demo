import type { Metadata } from "next";
import { AppTabBar } from "./AppTabBar";

export const metadata: Metadata = { title: "Member app" };

/**
 * Member app shell. Full-screen on phones; on a laptop it renders inside a
 * phone frame so it presents well during the pitch.
 */
export default function MemberAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-ink-950 md:grid md:place-items-center md:bg-industrial md:py-10">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-ink-900 md:h-[860px] md:min-h-0 md:overflow-hidden md:rounded-[3rem] md:border-[10px] md:border-ink-600 md:shadow-[0_40px_120px_-20px_rgb(47_107_255/0.35)]">
        <div className="no-scrollbar flex-1 overflow-y-auto pb-28">{children}</div>
        <AppTabBar />
      </div>
    </div>
  );
}
