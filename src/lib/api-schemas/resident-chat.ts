// Contract of the resident phone app's chat operations. Installed app builds depend on these shapes: add fields, never rename.
import { z } from "zod/v4";

const when = z.iso.datetime({ offset: true });

export const Chat = z.object({
  id: z.uuid(),
  // "group" or "private"; kept open so a later kind never breaks an installed build.
  kind: z.string(),
  title: z.string(),
  lastMessage: z.string().nullable(),
  lastMessageAt: when.nullable(),
  unread: z.number(),
  muted: z.boolean(),
  canSend: z.boolean(),
  members: z.number(),
});
export const ChatMessage = z.object({
  id: z.uuid(), senderId: z.uuid(), senderName: z.string(), mine: z.boolean(),
  // "text", "image", "document" or "system".
  kind: z.string(),
  text: z.string().nullable(), attachmentName: z.string().nullable(),
  deleted: z.boolean(), edited: z.boolean(), createdAt: when,
});
export const BlockedPerson = z.object({ userId: z.uuid(), name: z.string() });
export const ChatList = z.object({ chats: z.array(Chat), unreadTotal: z.number() });
export const ChatThread = z.object({
  chat: Chat, messages: z.array(ChatMessage), hasMore: z.boolean(), blocked: z.array(BlockedPerson),
  // Where the next older page starts; set whenever hasMore is true, even when every message on this page was hidden.
  nextBefore: z.uuid().nullable(),
});
export const ThreadInput = z.object({ id: z.uuid(), before: z.uuid().optional() });
export const SendInput = z.object({ id: z.uuid(), text: z.string().trim().min(1).max(4000) });
export const MuteInput = z.object({ id: z.uuid(), muted: z.boolean() });
export const ReportInput = z.object({ id: z.uuid(), reason: z.string().trim().min(3).max(300) });
export const BlockInput = z.object({ chatId: z.uuid(), userId: z.uuid() });
export const UnblockInput = z.object({ userId: z.uuid() });
export const Ok = z.object({ ok: z.boolean() });

const iso = (value: string) => new Date(value).toISOString();

export type ChatListRow = {
  id: string; conversation_type: string; title: string | null; other_name: string | null; last_message: string | null;
  last_message_type: string | null; last_message_at: string | null; last_sender_id: string | null; last_is_deleted: boolean | null;
  unread_count: number | null; manual_unread: boolean | null; is_muted: boolean | null; is_active: boolean | null; is_archived?: boolean | null;
  member_count: number | null;
};
export type ChatMessageRow = {
  id: string; sender_id: string; message_type: string; message: string | null; attachment_name: string | null;
  is_deleted: boolean; is_edited: boolean; created_at: string;
};

/**
 * One chat as the phone lists it. A blocked person's last message is never previewed or counted (`hiddenUnread` is how
 * many of the unread messages are theirs), and a chat the resident was removed from never counts as unread.
 */
export function toChat(row: ChatListRow, blocked: ReadonlySet<string>, hiddenUnread = 0) {
  const hidden = row.last_sender_id != null && blocked.has(row.last_sender_id) && row.last_message_type !== "system";
  const preview = row.last_message_type == null ? null
    : hidden ? "Hidden message"
    : row.last_is_deleted ? "Message deleted"
    : row.last_message_type === "image" || row.last_message_type === "document" ? row.last_message || "Attachment"
    : row.last_message;
  return {
    id: row.id, kind: row.conversation_type,
    title: (row.conversation_type === "private" ? row.other_name : row.title) || (row.conversation_type === "private" ? "Chat" : "Group"),
    lastMessage: preview, lastMessageAt: row.last_message_at ? iso(row.last_message_at) : null,
    unread: row.is_active ? Math.max((row.unread_count ?? 0) - hiddenUnread, row.manual_unread ? 1 : 0, 0) : 0, muted: !!row.is_muted, canSend: !!row.is_active,
    members: row.member_count ?? 0,
  };
}

/** Unread messages the resident should be alerted about: muted and archived chats are left out, as in the portal. */
export const unreadTotal = (chats: { unread: number; muted: boolean; archived?: boolean }[]) =>
  chats.reduce((sum, c) => sum + (c.muted || c.archived ? 0 : c.unread), 0);

/** Messages as the phone shows them: blocked people's messages are dropped, deleted text is never sent. */
export function toMessages(rows: ChatMessageRow[], me: string, names: ReadonlyMap<string, string>, blocked: ReadonlySet<string>) {
  return rows
    .filter((m) => m.message_type === "system" || !blocked.has(m.sender_id))
    .map((m) => ({
      id: m.id, senderId: m.sender_id, senderName: names.get(m.sender_id) ?? "Former member", mine: m.sender_id === me,
      kind: m.message_type, text: m.is_deleted ? null : m.message, attachmentName: m.is_deleted ? null : m.attachment_name,
      deleted: m.is_deleted, edited: m.is_edited, createdAt: iso(m.created_at),
    }));
}
