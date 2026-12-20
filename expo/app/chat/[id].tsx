import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Failure, Icon, RowsSkeleton } from "@/components/app/parts";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import {
  blockResidentChatMember, getResidentChat, markResidentChatRead, reportResidentChatMessage, sendResidentChatMessage,
  setResidentChatMuted, unblockResidentChatMember, type GetResidentChatOutput,
} from "@/lib/api.gen";
import { refreshChats, setOpenChat, useChats } from "@/lib/chat";
import { clearChatAlert } from "@/lib/chat-alerts";
import { shortWhen } from "@/lib/format";
import { endSessionIfRefused } from "@/lib/session";
import { space, useThemeColors } from "@/lib/theme";
import { failureMessage } from "@/lib/use-api";

type Message = GetResidentChatOutput["messages"][number];
type Draft = { id: string; text: string; failed: boolean };
type Row = { key: string; message?: Message; draft?: Draft; named: boolean };

const REASONS = ["Spam or advertising", "Abusive or threatening", "Scam or fraud", "Something else"];

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { rings } = useChats();
  const [thread, setThread] = useState<GetResidentChatOutput | null>(null);
  const [older, setOlder] = useState<Message[]>([]);
  // Where the next older page starts once one has been loaded; until then the first page says.
  const [olderCursor, setOlderCursor] = useState<{ more: boolean; before: string | null } | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [picked, setPicked] = useState<Message | null>(null);
  const draftCount = useRef(0);
  // Alerts rise above the message field instead of covering it.
  useToastClearance(44 + space.stack * 2);

  const load = useCallback(async () => {
    try {
      const data = await getResidentChat({ id });
      setThread(data);
      setError(null);
      clearChatAlert(id);
      // Opening the conversation is reading it.
      if (data.chat.unread > 0) void markResidentChatRead({ id }).then(refreshChats, () => undefined);
    } catch (e) {
      if (!endSessionIfRefused(e)) setError(failureMessage(e, "load this chat"));
    }
  }, [id]);

  useFocusEffect(useCallback(() => {
    setOpenChat(id);
    void load();
    return () => setOpenChat(null);
  }, [id, load]));
  // Each doorbell ring after the first load brings the newest messages in.
  const firstRing = useRef(rings);
  useEffect(() => { if (rings !== firstRing.current) void load(); }, [rings, load]);

  const messages = useMemo(() => {
    const newest = thread?.messages ?? [];
    const seen = new Set(newest.map((m) => m.id));
    return [...newest, ...older.filter((m) => !seen.has(m.id))];
  }, [thread, older]);
  const hasMore = olderCursor ? olderCursor.more : (thread?.hasMore ?? false);
  const nextBefore = olderCursor ? olderCursor.before : (thread?.nextBefore ?? null);
  const group = thread?.chat.kind !== "private";

  const rows = useMemo<Row[]>(() => [
    ...drafts.map((draft) => ({ key: draft.id, draft, named: false })),
    // Newest first. A name leads each run of messages from one person in a group.
    ...messages.map((message, i) => {
      const above = messages[i + 1];
      return { key: message.id, message, named: group && !message.mine && message.kind !== "system" && (above?.senderId !== message.senderId || above.kind === "system") };
    }),
  ], [drafts, messages, group]);

  const loadOlder = async () => {
    if (!hasMore || loadingOlder || !nextBefore) return;
    setLoadingOlder(true);
    try {
      const page = await getResidentChat({ id, before: nextBefore });
      setOlder((current) => [...current, ...page.messages]);
      setOlderCursor({ more: page.hasMore, before: page.nextBefore });
    } catch (e) {
      if (!endSessionIfRefused(e)) toast.show({ message: "Earlier messages didn't load. Scroll up to try again." });
    } finally { setLoadingOlder(false); }
  };

  const deliver = async (draft: Draft) => {
    setProblem(null);
    try {
      const sent = await sendResidentChatMessage({ id, text: draft.text });
      setDrafts((current) => current.filter((d) => d.id !== draft.id));
      setThread((current) => (current && !current.messages.some((m) => m.id === sent.id) ? { ...current, messages: [sent, ...current.messages] } : current));
      void refreshChats();
    } catch (e) {
      if (endSessionIfRefused(e)) return;
      setDrafts((current) => current.map((d) => (d.id === draft.id ? { ...d, failed: true } : d)));
      setProblem(failureMessage(e, "send your message"));
    }
  };
  const send = () => {
    const body = text.trim();
    if (!body) return;
    draftCount.current += 1;
    const draft = { id: `draft-${draftCount.current}`, text: body, failed: false };
    setDrafts((current) => [draft, ...current]);
    setText("");
    void deliver(draft);
  };
  const retry = (draft: Draft) => {
    const next = { ...draft, failed: false };
    setDrafts((current) => current.map((d) => (d.id === draft.id ? next : d)));
    void deliver(next);
  };

  const toggleMute = async () => {
    if (!thread) return;
    const muted = !thread.chat.muted;
    setThread({ ...thread, chat: { ...thread.chat, muted } });
    try {
      await setResidentChatMuted({ id, muted });
      toast.show({ message: muted ? "Alerts muted for this chat" : "Alerts on for this chat" });
      void refreshChats();
    } catch (e) {
      setThread((current) => (current ? { ...current, chat: { ...current.chat, muted: !muted } } : current));
      if (!endSessionIfRefused(e)) toast.show({ message: failureMessage(e, "change alerts for this chat") });
    }
  };
  const report = async (message: Message, reason: string) => {
    setPicked(null);
    try {
      await reportResidentChatMessage({ id: message.id, reason });
      toast.show({ message: "Reported. SmatraPay will review it." });
    } catch (e) {
      if (!endSessionIfRefused(e)) toast.show({ message: failureMessage(e, "send your report") });
    }
  };
  const block = async (message: Message) => {
    setPicked(null);
    try {
      await blockResidentChatMember({ chatId: id, userId: message.senderId });
      toast.show({ message: `${message.senderName} blocked` });
      setOlder([]); setOlderCursor(null);
      await load();
      void refreshChats();
    } catch (e) {
      if (!endSessionIfRefused(e)) toast.show({ message: failureMessage(e, "block this person") });
    }
  };
  const unblock = async (userId: string, name: string) => {
    try {
      await unblockResidentChatMember({ userId });
      toast.show({ message: `${name} unblocked` });
      setOlder([]); setOlderCursor(null);
      await load();
      void refreshChats();
    } catch (e) {
      if (!endSessionIfRefused(e)) toast.show({ message: failureMessage(e, "unblock this person") });
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 44 : 0}
    >
      <Stack.Screen options={{ title: thread?.chat.title ?? "Chat" }} />
      {thread ? (
        <HeaderActions actions={[{ icon: "ellipsis.circle", label: "More", menu: [{ label: thread.chat.muted ? "Turn alerts on" : "Mute alerts", onPress: () => void toggleMute() }] }]} />
      ) : null}
      {!thread ? (
        <View style={{ flex: 1, padding: space.margin }}>
          {error ? <Failure message={error} onRetry={() => void load()} /> : <RowsSkeleton rows={5} />}
        </View>
      ) : (
        <FlatList
          inverted
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: space.margin, paddingVertical: space.item }}
          keyboardShouldPersistTaps="handled"
          data={rows}
          keyExtractor={(row) => row.key}
          onEndReached={() => void loadOlder()}
          onEndReachedThreshold={0.4}
          ItemSeparatorComponent={Gap}
          ListEmptyComponent={
            hasMore
              ? <Button variant="tinted" className="my-group self-center" onPress={() => void loadOlder()} disabled={loadingOlder}>Show earlier messages</Button>
              : <Text className="py-group text-center text-[15px] text-muted-foreground">No messages yet. Say hello.</Text>
          }
          ListFooterComponent={
            loadingOlder ? <ActivityIndicator color={c.primary} style={{ paddingVertical: space.item }} />
              : thread.blocked.length > 0 ? (
                <View className="pb-item" style={{ gap: 4 }}>
                  {thread.blocked.map((person) => (
                    <Pressable key={person.userId} accessibilityRole="button" onPress={() => void unblock(person.userId, person.name)} className="min-h-[44px] flex-row items-center justify-between gap-item rounded-control bg-secondary px-inset active:opacity-60">
                      <Text className="flex-1 text-[13px] text-muted-foreground">Messages from {person.name} are hidden.</Text>
                      <Text className="text-[15px] font-semibold text-primary">Unblock</Text>
                    </Pressable>
                  ))}
                </View>
              ) : undefined
          }
          renderItem={({ item }) => <Bubble row={item} onPick={setPicked} onRetry={retry} />}
        />
      )}
      {thread ? (
        thread.chat.canSend ? (
          <View style={{ paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.stack, gap: 4 }}>
            {problem ? <Text className="text-[13px] text-destructive">{problem}</Text> : null}
            <View className="flex-row items-end gap-stack">
              <Input
                value={text}
                onChangeText={setText}
                placeholder="Message"
                multiline
                // One line until the message grows; the web preview's field starts two lines tall otherwise.
                {...(Platform.OS === "web" ? { rows: 1 } : null)}
                accessibilityLabel="Message"
                className="max-h-[120px] flex-1 rounded-[22px] text-[17px]"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send"
                accessibilityState={{ disabled: !text.trim() }}
                disabled={!text.trim()}
                onPress={send}
                className={text.trim() ? "h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80" : "h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary"}
              >
                <Icon name="paperplane.fill" size={20} color={text.trim() ? c.primaryForeground : c.mutedForeground} />
              </Pressable>
            </View>
          </View>
        ) : (
          <Text className="px-margin text-center text-[15px] text-muted-foreground" style={{ paddingTop: space.item, paddingBottom: insets.bottom + space.item }}>
            You can read this chat but can no longer send messages in it.
          </Text>
        )
      ) : null}
      <MessageActions message={picked} onClose={() => setPicked(null)} onReport={report} onBlock={block} />
    </KeyboardAvoidingView>
  );
}

function Gap() {
  return <View style={{ height: space.stack }} />;
}

function Bubble({ row, onPick, onRetry }: { row: Row; onPick: (m: Message) => void; onRetry: (d: Draft) => void }) {
  if (row.draft) {
    const draft = row.draft;
    return (
      <Pressable
        accessibilityRole={draft.failed ? "button" : "text"}
        accessibilityLabel={draft.failed ? `Not sent: ${draft.text}. Tap to try again.` : `Sending: ${draft.text}`}
        disabled={!draft.failed}
        onPress={() => onRetry(draft)}
        className="max-w-[82%] self-end"
        style={{ gap: 2 }}
      >
        <View className={draft.failed ? "min-h-[44px] justify-center rounded-[18px] bg-secondary px-inset py-stack" : "min-h-[44px] justify-center rounded-[18px] bg-primary/60 px-inset py-stack"}>
          <Text className={draft.failed ? "text-[17px] text-foreground" : "text-[17px] text-primary-foreground"}>{draft.text}</Text>
        </View>
        <Text className={draft.failed ? "self-end text-[13px] text-destructive" : "self-end text-[13px] text-muted-foreground"}>{draft.failed ? "Not sent. Tap to try again." : "Sending…"}</Text>
      </Pressable>
    );
  }
  const m = row.message;
  if (!m) return null;
  if (m.kind === "system") return <Text className="self-center px-inset text-center text-[13px] text-muted-foreground">{m.text}</Text>;
  const body = m.deleted ? "Message deleted" : m.text;
  const content = (
    <>
      {body ? <Text className={m.mine ? "text-[17px] text-primary-foreground" : m.deleted ? "text-[17px] italic text-muted-foreground" : "text-[17px] text-foreground"}>{body}</Text> : null}
      {m.attachmentName ? (
        <View className="flex-row items-center gap-stack">
          <Icon name="paperclip" size={16} />
          <Text className={m.mine ? "flex-1 text-[15px] text-primary-foreground" : "flex-1 text-[15px] text-foreground"}>{m.attachmentName} · open it on the SmatraPay website</Text>
        </View>
      ) : null}
    </>
  );
  const stamp = `${shortWhen(m.createdAt)}${m.edited && !m.deleted ? " · edited" : ""}`;
  if (m.mine) {
    return (
      <View className="max-w-[82%] self-end" style={{ gap: 2 }}>
        <View className="min-h-[44px] justify-center rounded-[18px] bg-primary px-inset py-stack" style={{ gap: 4 }}>{content}</View>
        <Text className="self-end text-[13px] text-muted-foreground">{stamp}</Text>
      </View>
    );
  }
  return (
    <View className="max-w-[82%] self-start" style={{ gap: 2 }}>
      {row.named ? <Text className="text-[13px] font-semibold text-muted-foreground">{m.senderName}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${m.senderName}: ${body ?? m.attachmentName ?? "message"}`}
        accessibilityHint="Report this message or block this person"
        onPress={() => onPick(m)}
        className="min-h-[44px] justify-center rounded-[18px] bg-secondary px-inset py-stack active:opacity-60"
        style={{ gap: 4 }}
      >
        {content}
      </Pressable>
      <Text className="text-[13px] text-muted-foreground">{stamp}</Text>
    </View>
  );
}

function MessageActions({ message, onClose, onReport, onBlock }: { message: Message | null; onClose: () => void; onReport: (m: Message, reason: string) => void; onBlock: (m: Message) => void }) {
  const insets = useSafeAreaInsets();
  const [reporting, setReporting] = useState(false);
  useEffect(() => { if (!message) setReporting(false); }, [message]);
  const item = "min-h-[52px] justify-center border-b-hairline border-border active:opacity-60";
  return (
    <Modal visible={!!message} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
      {message ? (
        <View className="bg-card px-margin pt-inset" style={{ paddingBottom: insets.bottom + space.inset, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
          <Text accessibilityRole="header" className="pb-stack text-[13px] text-muted-foreground" numberOfLines={2}>
            {reporting ? "Why are you reporting this message?" : `${message.senderName}: ${message.text ?? message.attachmentName ?? "Message"}`}
          </Text>
          {reporting ? REASONS.map((reason) => (
            <Pressable key={reason} accessibilityRole="button" onPress={() => onReport(message, reason)} className={item}>
              <Text className="text-[17px]">{reason}</Text>
            </Pressable>
          )) : (
            <>
              <Pressable accessibilityRole="button" onPress={() => setReporting(true)} className={item}>
                <Text className="text-[17px]">Report message</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => onBlock(message)} className={item}>
                <Text className="text-[17px] text-destructive">Block {message.senderName}</Text>
              </Pressable>
            </>
          )}
          <Pressable accessibilityRole="button" onPress={onClose} className="min-h-[52px] justify-center active:opacity-60">
            <Text className="text-[17px] font-semibold text-primary">Cancel</Text>
          </Pressable>
        </View>
      ) : null}
    </Modal>
  );
}
