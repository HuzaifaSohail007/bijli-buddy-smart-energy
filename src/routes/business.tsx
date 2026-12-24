import { createFileRoute } from "@tanstack/react-router";
import { BusinessPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/business")({
  head: () => pageHead("Business energy", "Review commercial equipment use and estimated electricity costs."),
  component: BusinessPage,
});