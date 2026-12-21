import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { DemoSwitcher } from "@/components/shared/DemoSwitcher";
import { Toaster } from "@/components/shared/Toaster";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700", "800"], style: ["normal", "italic"], variable: "--font-barlow" });

export const metadata: Metadata = {
  title: { default: "T40 Gym & Fitness Arena", template: "%s · T40" },
  description: "Premium quality. Close community. Unmatched experience. Kafr Abdou, Alexandria.",
  formatDetection: {
    telephone: false,
    date: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable}`}>
      <body>
        {children}
        <DemoSwitcher />
        <Toaster />
      </body>
    </html>
  );
}
