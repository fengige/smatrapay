import { createFileRoute } from "@tanstack/react-router";
import { checkRoleAccess } from "@/lib/auth.functions";
import { NotificationsInboxPage } from "@/components/NotificationsInboxPage";

export const Route = createFileRoute("/_authenticated/landlord/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications · Landlord Portal · SmatraPay" },
      {
        name: "description",
        content: "Alerts about your properties, meters and payments on your SmatraPay landlord account.",
      },
      { property: "og:title", content: "Notifications · Landlord Portal · SmatraPay" },
      {
        property: "og:description",
        content: "Your landlord notification inbox in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: () => checkRoleAccess({ data: { role: "landlord" } }),
  component: LandlordNotifications,
  errorComponent: ({ error }) => <p className="p-8 text-sm text-destructive">{(error as Error).message}</p>,
});

function LandlordNotifications() {
  const access = Route.useLoaderData();
  return (
    <NotificationsInboxPage
      access={access}
      title="Notifications"
      description="Activity on your landlord account."
    />
  );
}
