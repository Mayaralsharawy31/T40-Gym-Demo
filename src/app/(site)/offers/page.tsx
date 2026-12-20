import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { OffersList } from "./OffersList";

export const metadata: Metadata = { title: "Offers" };

export default function OffersPage() {
  return (
    <>
      <PageIntro eyebrow="Offers" title={<>More <span className="text-blue-400">for members</span></>} lead="Current promotions, partner discounts and the benefits that come with every T40 membership." />
      <OffersList />
    </>
  );
}
