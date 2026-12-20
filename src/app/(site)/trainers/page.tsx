import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { CoachList } from "./CoachList";

export const metadata: Metadata = { title: "Coaches" };

export default function CoachesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Coaches"
        title={<>Meet the <span className="text-blue-400">team</span></>}
        lead="Certified coaches for strength, conditioning, pilates and mobility. Train with them in class or one-to-one."
      />
      <CoachList />
    </>
  );
}
