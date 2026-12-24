import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/signup")({
  head: () => pageHead("Create account", "Frontend demo sign-up screen for Bijli Buddy."),
  component: () => <AuthPage kind="signup" />,
});