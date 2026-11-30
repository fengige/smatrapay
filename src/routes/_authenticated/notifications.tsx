import { createFileRoute } from "@tanstack/react-router";
import { checkRoleAccess } from "@/lib/auth.functions";
import { NotificationsInboxPage } from "@/components/NotificationsInboxPage";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications · Administrator · SmatraPay" },
      {
        name: "description",
        content: "Alerts about vendors, landlords, residents, meters and payments on your SmatraPay administrator account.",
      },
      { property: "og:title", content: "Notifications · Administrator · SmatraPay" },
      {
        property: "og:description",
        content: "Your administrator notification inbox in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: () => checkRoleAccess({ data: { role: "admin" } }),
  component: AdminNotifications,
  errorComponent: ({ error }) => <p className="p-8 text-sm text-destructive">{(error as Error).message}</p>,
});

function AdminNotifications() {
  const access = Route.useLoaderData();
  return (
    <NotificationsInboxPage
      access={access}
      title="Notifications"
      description="Activity on your administrator account."
    />
  );
}
