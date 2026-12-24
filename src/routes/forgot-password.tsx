import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Reset password", "Frontend demo password reset screen for Bijli Buddy."),
  component: () => <AuthPage kind="forgot" />,
});