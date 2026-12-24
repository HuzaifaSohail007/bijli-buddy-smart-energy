import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  head: () => pageHead("Dashboard", "Your energy, made easier to understand."),
  component: DashboardPage,
});
