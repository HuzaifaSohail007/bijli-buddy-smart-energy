import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings", "Manage your profile, rate, language, and demo notification preferences."),
  component: SettingsPage,
});