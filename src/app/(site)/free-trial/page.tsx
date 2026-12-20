import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { TrialForm } from "./TrialForm";

export const metadata: Metadata = { title: "Free trial" };

export default function FreeTrialPage() {
  return (
    <>
      <PageIntro
        eyebrow="Free trial"
        title={<>Your first session is <span className="text-blue-400">on us</span></>}
        lead="Pick what you'd like to try and when. A coach will show you around and help you get started."
        photo={{ src: "/images/trial-chalk.jpg", alt: "Athlete chalking hands before training" }}
      />
      <TrialForm />
    </>
  );
}
