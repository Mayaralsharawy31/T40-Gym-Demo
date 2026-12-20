import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { MembershipPlans } from "./MembershipPlans";

export const metadata: Metadata = { title: "Membership" };

export default function MembershipPage() {
  return (
    <>
      <PageIntro
        eyebrow="Membership"
        title={<>Choose your <span className="text-blue-400">plan</span></>}
        lead="Simple monthly packages. Join online in a few minutes and start training the same week."
      />
      <MembershipPlans />
    </>
  );
}
