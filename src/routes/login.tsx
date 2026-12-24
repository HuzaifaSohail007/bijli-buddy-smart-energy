import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign in", "Frontend demo sign-in screen for Bijli Buddy."),
  component: () => <AuthPage kind="login" />,
});