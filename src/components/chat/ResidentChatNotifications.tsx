import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chatKeys, listConversations } from "@/lib/chat-client";
import { conversationName, shortTime } from "@/lib/chat";

function useUnreadChats() {
  // Shares the top bar's chat query, which live chat events refresh automatically.
  const q = useQuery({ queryKey: chatKeys.list, queryFn: listConversations, refetchInterval: 90_000 });
  const items = (q.data ?? []).filter((c) => c.is_active && !c.is_archived && (c.unread_count > 0 || c.manual_unread));
  const total = items.reduce((n, c) => n + c.unread_count + (c.manual_unread ? 1 : 0), 0);
  return { q, items, total };
}

/** Mobile top-bar chat icon with a live unread count. */
export function ResidentChatButton() {
  const { total } = useUnreadChats();
  return <Button asChild variant="ghost" size="icon" className="relative size-11">
    <Link to="/chat" aria-label={total ? `Messages, ${total} unread` : "Messages"}>
      <MessageSquare />
      {total > 0 && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-primary px-1 text-center text-[0.6rem] font-bold leading-4 text-primary-foreground">{total > 99 ? "99+" : total}</span>}
    </Link>
  </Button>;
}

type UnreadChat = ReturnType<typeof useUnreadChats>["items"][number];
const countOf = (list: UnreadChat[]) => list.reduce((n, c) => n + c.unread_count + (c.manual_unread ? 1 : 0), 0);

function ChatGroup({ label, items }: { label: string; items: UnreadChat[] }) {
  const total = countOf(items);
  return <div className="mt-3">
    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}
      <span className={`rounded-full px-1.5 text-[0.65rem] leading-5 ${total ? "bg-primary text-primary-foreground" : "bg-secondary"}`} aria-label={`${total} unread`}>{total > 99 ? "99+" : total}</span>
    </h3>
    {items.length === 0 ? <p className="py-2 text-sm text-muted-foreground">No unread messages.</p> : <ul className="divide-y divide-border">
      {items.map((c) => <li key={c.id}>
        <Link to="/chat" search={{ c: c.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 py-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-semibold">{conversationName(c)}</p>
            <p className="truncate text-muted-foreground">{c.last_message ?? "New attachment"}</p>
          </div>
          <div className="shrink-0 text-right">
            {c.last_message_at && <p className="text-xs text-muted-foreground">{shortTime(c.last_message_at)}</p>}
            <span className="mt-1 inline-block rounded-full bg-primary px-1.5 text-[0.65rem] font-bold leading-5 text-primary-foreground">{c.unread_count || "•"}</span>
          </div>
        </Link>
      </li>)}
    </ul>}
  </div>;
}

/** Unread private and group chat conversations shown on Notifications pages. */
export function ResidentChatNotifications({ showGroups = false }: { showGroups?: boolean }) {
  const { q, items, total } = useUnreadChats();
  const groups = items.filter((c) => c.conversation_type === "group");
  const privates = items.filter((c) => c.conversation_type !== "group");
  return <section aria-label="Chat messages" className="mb-4 rounded-2xl border border-border bg-card p-4">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <h2 className="min-w-0 truncate text-sm font-bold">Chat messages{total ? ` · ${total} unread` : ""}</h2>
      <Button asChild variant="link" className="min-h-11 px-0"><Link to="/chat">Open chat</Link></Button>
    </div>
    {q.isPending ? <p role="status" className="text-sm text-muted-foreground">Loading messages…</p>
      : q.error ? <p role="alert" className="text-sm text-destructive">Could not load chat messages.</p>
      : <><ChatGroup label="Private chats" items={privates} />{(showGroups || groups.length > 0) && <ChatGroup label="Group chats" items={groups} />}</>}
  </section>;
}

export { ResidentChatNotifications as ChatNotifications };
