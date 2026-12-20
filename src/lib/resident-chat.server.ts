// Chat for the resident phone app. Every read and write runs as the resident, so the portal's chat rules
// (membership, serving-vendor checks, sending limits, suspension) apply unchanged.
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { apiError } from "./api-route";
import { toChat, toMessages, unreadTotal, type ChatListRow, type ChatMessageRow } from "./api-schemas/resident-chat";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };
const PAGE = 40;
const MESSAGE_FIELDS = "id, sender_id, message_type, message, attachment_name, is_deleted, is_edited, created_at";

/** A refusal raised by a chat rule keeps its wording; anything else stays an internal error. */
function check(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (error.code === "P0001" || error.code === "42501") throw new Error(error.message);
  throw error;
}

async function blockedIds({ supabase, userId }: Ctx) {
  const { data, error } = await supabase.from("chat_blocks").select("blocked_user_id").eq("user_id", userId);
  check(error);
  return new Set((data ?? []).map((b) => b.blocked_user_id));
}

async function listRows({ supabase }: Ctx) {
  const { data, error } = await supabase.rpc("chat_conversation_list");
  check(error);
  return (data ?? []) as ChatListRow[];
}

/** How many of each chat's unread messages come from people the caller blocked, so they neither count nor alert. */
async function hiddenUnread({ supabase, userId }: Ctx, rows: ChatListRow[], blocked: ReadonlySet<string>) {
  const hidden = new Map<string, number>();
  const affected = rows.filter((r) => r.is_active && (r.unread_count ?? 0) > 0);
  if (blocked.size === 0 || affected.length === 0) return hidden;
  const mine = await supabase.from("chat_participants").select("conversation_id, last_read_at").eq("user_id", userId).in("conversation_id", affected.map((r) => r.id));
  check(mine.error);
  await Promise.all((mine.data ?? []).map(async (p) => {
    const { count, error } = await supabase.from("chat_messages").select("id", { count: "exact", head: true })
      .eq("conversation_id", p.conversation_id).in("sender_id", [...blocked]).neq("message_type", "system").eq("is_deleted", false).gt("created_at", p.last_read_at);
    check(error);
    hidden.set(p.conversation_id, count ?? 0);
  }));
  return hidden;
}

export async function residentChats(ctx: Ctx) {
  const [rows, blocked] = await Promise.all([listRows(ctx), blockedIds(ctx)]);
  const hidden = await hiddenUnread(ctx, rows, blocked);
  const chats = rows.map((row) => toChat(row, blocked, hidden.get(row.id) ?? 0));
  return { chats, unreadTotal: unreadTotal(chats.map((chat, i) => ({ ...chat, archived: !!rows[i]?.is_archived }))) };
}

export async function residentChatThread(ctx: Ctx, input: { id: string; before?: string | undefined }) {
  const { supabase, userId } = ctx;
  const [rows, blocked, members, me] = await Promise.all([
    listRows(ctx), blockedIds(ctx),
    supabase.rpc("chat_member_directory", { p_conversation: input.id }),
    supabase.from("chat_participants").select("cleared_at").eq("conversation_id", input.id).eq("user_id", userId).maybeSingle(),
  ]);
  const row = rows.find((r) => r.id === input.id);
  if (!row) throw apiError(404, "Chat not found");
  check(members.error); check(me.error);
  const names = new Map((members.data ?? []).map((m) => [m.user_id, m.name || "Member"]));

  let before: { id: string; created_at: string } | null = null;
  if (input.before) {
    // The cursor is a message the caller can read; its exact stored time keeps pages from skipping or repeating.
    const cursor = await supabase.from("chat_messages").select("id, created_at").eq("id", input.before).eq("conversation_id", input.id).maybeSingle();
    check(cursor.error);
    if (!cursor.data) throw apiError(404, "Message not found");
    before = cursor.data;
  }
  // Blocked people's messages are dropped after reading, so keep reading until a page's worth can be shown.
  const shown: ReturnType<typeof toMessages> = [];
  let hasMore = true;
  for (let round = 0; round < 5 && hasMore && shown.length < PAGE; round++) {
    let query = supabase.from("chat_messages").select(MESSAGE_FIELDS).eq("conversation_id", input.id)
      .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(PAGE + 1);
    if (before) query = query.or(`created_at.lt.${before.created_at},and(created_at.eq.${before.created_at},id.lt.${before.id})`);
    if (me.data?.cleared_at) query = query.gt("created_at", me.data.cleared_at);
    const page = await query;
    check(page.error);
    const found = (page.data ?? []) as ChatMessageRow[];
    const rowsRead = found.slice(0, PAGE);
    hasMore = found.length > PAGE;
    // Newest first, as the phone's list draws them.
    shown.push(...toMessages(rowsRead, userId, names, blocked));
    const last = rowsRead[rowsRead.length - 1];
    if (last) before = { id: last.id, created_at: last.created_at };
  }
  return {
    chat: toChat(row, blocked),
    messages: shown,
    hasMore,
    nextBefore: hasMore && before ? before.id : null,
    blocked: [...blocked].filter((id) => names.has(id)).map((id) => ({ userId: id, name: names.get(id) ?? "Member" })),
  };
}

export async function sendResidentChat({ supabase, userId }: Ctx, input: { id: string; text: string }) {
  const sent = await supabase.rpc("send_chat_message", { p_conversation: input.id, p_message: input.text });
  check(sent.error);
  const [row, name] = await Promise.all([
    supabase.from("chat_messages").select(MESSAGE_FIELDS).eq("id", sent.data as string).single(),
    supabase.from("users").select("name").eq("id", userId).maybeSingle(),
  ]);
  check(row.error);
  const [message] = toMessages([row.data as ChatMessageRow], userId, new Map([[userId, name.data?.name || "You"]]), new Set());
  if (!message) throw apiError(404, "Message not found");
  return message;
}

export async function markResidentChatRead({ supabase }: Ctx, id: string) {
  check((await supabase.rpc("mark_chat_read", { p_conversation: id })).error);
  return { ok: true };
}

export async function muteResidentChat({ supabase }: Ctx, input: { id: string; muted: boolean }) {
  check((await supabase.rpc("set_chat_flags", { p_conversation: input.id, p_flag: "muted", p_value: input.muted })).error);
  return { ok: true };
}

export async function reportResidentChatMessage({ supabase }: Ctx, input: { id: string; reason: string }) {
  check((await supabase.rpc("report_chat_message", { p_message: input.id, p_reason: input.reason })).error);
  return { ok: true };
}

/** Hides one member's messages from the caller. Only someone the caller shares this chat with can be blocked. */
export async function blockResidentChatMember({ supabase, userId }: Ctx, input: { chatId: string; userId: string }) {
  if (input.userId === userId) throw new Error("You cannot block yourself.");
  const members = await supabase.rpc("chat_member_directory", { p_conversation: input.chatId });
  check(members.error);
  if (!(members.data ?? []).some((m) => m.user_id === input.userId)) throw apiError(404, "Member not found");
  const { error } = await supabase.from("chat_blocks").upsert({ user_id: userId, blocked_user_id: input.userId }, { onConflict: "user_id,blocked_user_id", ignoreDuplicates: true });
  check(error);
  return { ok: true };
}

export async function unblockResidentChatMember({ supabase, userId }: Ctx, blockedUserId: string) {
  check((await supabase.from("chat_blocks").delete().eq("user_id", userId).eq("blocked_user_id", blockedUserId)).error);
  return { ok: true };
}
