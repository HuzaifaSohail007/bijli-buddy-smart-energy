import { createFileRoute } from "@tanstack/react-router";
import { LoadSheddingPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/load-shedding")({
  head: () => pageHead("Load-shedding tracker", "Save manually entered outage timings for your area."),
  component: LoadSheddingPage,
});