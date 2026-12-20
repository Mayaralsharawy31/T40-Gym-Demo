import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/site/PageIntro";
import { JoinFlow } from "./JoinFlow";

export const metadata: Metadata = { title: "Join online" };

export default function JoinPage() {
  return (
    <>
      <PageIntro eyebrow="Join online" title={<>Become a <span className="text-blue-400">member</span></>} lead="Three quick steps. Our front desk confirms your membership and your member app is ready on your first visit." />
      <Suspense fallback={<div className="h-96" />}>
        <JoinFlow />
      </Suspense>
    </>
  );
}
