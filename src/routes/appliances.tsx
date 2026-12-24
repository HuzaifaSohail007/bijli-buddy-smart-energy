import { createFileRoute } from "@tanstack/react-router";
import { AppliancesPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/appliances")({
  head: () => pageHead("Appliance tracker", "Track appliances, estimated usage, and costs."),
  component: AppliancesPage,
});