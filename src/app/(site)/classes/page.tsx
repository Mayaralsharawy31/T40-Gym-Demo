import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { ClassSchedule } from "./ClassSchedule";

export const metadata: Metadata = { title: "Classes" };

export default function ClassesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Classes & timetable"
        title={<>Find your <span className="text-blue-400">class</span></>}
        lead="Coached group sessions every day of the week. Pick a day, check the spots left and try your first class free."
      />
      <ClassSchedule />
    </>
  );
}
