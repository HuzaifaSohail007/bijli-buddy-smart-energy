import { createFileRoute } from "@tanstack/react-router";
import { AssistantPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/assistant")({
  head: () => pageHead("Energy assistant", "Ask energy questions and see fixed, clearly labeled demo responses."),
  component: AssistantPage,
});