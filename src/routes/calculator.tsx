import { createFileRoute } from "@tanstack/react-router";
import { CalculatorPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/calculator")({
  head: () => pageHead("Bill calculator", "Estimate appliance electricity use and cost in PKR."),
  component: CalculatorPage,
});