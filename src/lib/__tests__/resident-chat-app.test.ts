import { describe, expect, it } from "vitest";

import { toChat, toMessages, unreadTotal, type ChatListRow, type ChatMessageRow } from "../api-schemas/resident-chat";

const row = (over: Partial<ChatListRow> = {}): ChatListRow => ({
  id: "c1", conversation_type: "group", title: "Sunrise Court notices", other_name: null, last_message: "Water off at 2pm", last_message_type: "text",
  last_message_at: "2026-12-20T10:00:00+00:00", last_sender_id: "staff", last_is_deleted: false, unread_count: 2, manual_unread: false,
  is_muted: false, is_active: true, member_count: 12, ...over,
});
const message = (over: Partial<ChatMessageRow> = {}): ChatMessageRow => ({
  id: "m1", sender_id: "staff", message_type: "text", message: "Hello", attachment_name: null, is_deleted: false, is_edited: false,
  created_at: "2026-12-20T10:00:00+00:00", ...over,
});

describe("resident phone app chat", () => {
  it("hides a blocked person's messages and last-message preview from the blocker", () => {
    const names = new Map([["staff", "Jane"], ["other", "Ali"]]);
    const shown = toMessages([message(), message({ id: "m2", sender_id: "other", message: "Hi" })], "me", names, new Set(["staff"]));
    expect(shown.map((m) => m.id)).toEqual(["m2"]);
    expect(toChat(row(), new Set(["staff"])).lastMessage).toBe("Hidden message");
  });

  it("never sends the text of a deleted message to the phone", () => {
    const [shown] = toMessages([message({ is_deleted: true, message: "secret", attachment_name: "a.pdf" })], "me", new Map(), new Set());
    expect(shown).toMatchObject({ deleted: true, text: null, attachmentName: null });
    expect(toChat(row({ last_is_deleted: true }), new Set()).lastMessage).toBe("Message deleted");
  });

  it("leaves muted and archived chats out of the unread alert count", () => {
    const chats = [toChat(row(), new Set()), toChat(row({ id: "c2", is_muted: true, unread_count: 5 }), new Set()), { ...toChat(row({ id: "c3", unread_count: 4 }), new Set()), archived: true }];
    expect(unreadTotal(chats)).toBe(2);
  });

  it("does not count a blocked person's unread messages", () => {
    expect(toChat(row({ unread_count: 3 }), new Set(["staff"]), 3).unread).toBe(0);
    expect(toChat(row({ unread_count: 3 }), new Set(["staff"]), 1).unread).toBe(2);
  });

  it("lists a chat the resident was removed from as read-only with nothing unread", () => {
    expect(toChat(row({ is_active: false, unread_count: 9 }), new Set())).toMatchObject({ canSend: false, unread: 0 });
  });

  it("names a private chat after the other person", () => {
    expect(toChat(row({ conversation_type: "private", title: null, other_name: "Jubilee Utilities" }), new Set()).title).toBe("Jubilee Utilities");
  });
});
