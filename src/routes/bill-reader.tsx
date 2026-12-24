import { createFileRoute } from "@tanstack/react-router";
import { BillReaderPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/bill-reader")({
  head: () => pageHead("Bill reader", "Preview a bill file and explore a clearly labeled sample explanation."),
  component: BillReaderPage,
});