import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/components/bijli-buddy/pages";
import { pageHead } from "@/lib/page-meta";

export const Route = createFileRoute("/notifications")({
  head: () => pageHead("Notifications", "Manage local demo reminders and preferences."),
  component: NotificationsPage,
});