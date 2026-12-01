import { ChatNotifications } from "@/components/chat/ResidentChatNotifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Bell } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { checkRoleAccess } from "@/lib/auth.functions";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications.functions";
import { EmptyState, ErrorBlock, LoadingBlock, formatDate } from "@/components/vendor/VendorUI";

type Access = Awaited<ReturnType<typeof checkRoleAccess>>;

/**
 * Shared notifications inbox for portals that do not have a dedicated page yet.
 * Reads are caller-bound: the server function only ever returns the signed-in
 * user's own rows, so nothing here widens access.
 */
export function NotificationsInboxPage({
  access,
  title,
  description,
}: {
  access: Access;
  title: string;
  description: string;
}) {
  const queryClient = useQueryClient();
  const fetchAll = useServerFn(listNotifications);
  const markOne = useServerFn(markNotificationRead);
  const markAll = useServerFn(markAllNotificationsRead);

  const { data, isLoading, error } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => fetchAll(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const readOne = useMutation({
    mutationFn: (id: string) => markOne({ data: { id } }),
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });
  const readAll = useMutation({
    mutationFn: () => markAll(),
    onSuccess: async () => {
      await invalidate();
      toast.success("All notifications marked as read");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const notifications = data?.notifications ?? [];

  return (
    <DashboardShell
      access={access}
      title={title}
      description={description}
      actions={
        <button
          className="btn-outline px-3 py-1.5 text-sm"
          disabled={!data?.unread || readAll.isPending}
          onClick={() => readAll.mutate()}
        >
          Mark all read
        </button>
      }
    >
      <ChatNotifications showGroups />
      {error ? (
        <ErrorBlock message={(error as Error).message} />
      ) : isLoading ? (
        <LoadingBlock />
      ) : notifications.length === 0 ? (
        <EmptyState title="No notifications" message="You have no notifications yet." />
      ) : (
        <ul className="space-y-2 pb-6">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex items-start gap-3 rounded-2xl border p-4 ${
                n.read_at ? "border-border bg-card" : "border-primary/30 bg-primary/5"
              }`}
            >
              <Bell className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{n.title}</p>
                {n.message && <p className="text-sm text-muted-foreground">{n.message}</p>}
                <p className="mt-1 text-xs text-muted-foreground">{formatDate(n.created_at)}</p>
              </div>
              {!n.read_at && (
                <button
                  className="btn-outline px-3 py-1 text-xs"
                  onClick={() => readOne.mutate(n.id)}
                  disabled={readOne.isPending}
                >
                  Mark read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  );
}
