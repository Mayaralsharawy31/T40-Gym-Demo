import type { Metadata } from "next";
import { DemoNotice } from "@/components/shared/DemoTag";
import { AdminSidebar } from "./AdminSidebar";

export const metadata: Metadata = { title: "Management" };

/** Management dashboard shell: sidebar + content area. Desktop-first, usable on tablet. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-ink-950">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <DemoNotice />
        {children}
      </div>
    </div>
  );
}
