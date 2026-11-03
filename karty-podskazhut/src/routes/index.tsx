import { createFileRoute } from "@tanstack/react-router";
import { OfferPage } from "@/components/offer-page";

export const Route = createFileRoute("/")({
  component: OfferPage,
});
