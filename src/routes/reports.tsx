import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/reports")({
  head: () => pageHead("Reports and analytics", "Review energy estimates, trends, and appliance costs."),
  component: ReportsPage,
});