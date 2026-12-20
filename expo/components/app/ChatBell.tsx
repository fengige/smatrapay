import type { RealtimeChannel } from "@supabase/supabase-js";
import { router } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";
import { type Chat, refreshChats, resetChats, ringChats, setArrivalHandler } from "@/lib/chat";
import { alertChat, startChatAlerts } from "@/lib/chat-alerts";

const openChat = (id: string) => router.push({ pathname: "/chat/[id]", params: { id } });
const headline = (chat: Chat) => (chat.kind === "private" ? `New message from ${chat.title}` : `New message in ${chat.title}`);

/**
 * Mounted while a resident is signed in. Listens on the resident's private chat doorbell, which carries no
 * message; each ring, reconnect and return to the app reads the chats again through the app's operations.
 */
export function ChatBell() {
  const toast = useToast();
  useEffect(() => {
    let live = true;
    let channel: RealtimeChannel | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ring = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void ringChats(), 250);
    };
    setArrivalHandler((chat) => {
      if (AppState.currentState === "active") {
        toast.show({ message: headline(chat), symbol: "message.fill", action: { label: "Open", onPress: () => openChat(chat.id) } });
      } else {
        void alertChat(chat.id, headline(chat)).catch(() => undefined);
      }
    });
    const stopAlerts = startChatAlerts(openChat);
    void refreshChats();
    void supabase.auth.getSession().then(({ data }) => {
      const userId = data.session?.user.id;
      if (!live || !userId) return;
      channel = supabase
        .channel(`chat:user:${userId}`, { config: { private: true } })
        .on("broadcast", { event: "*" }, ring)
        .subscribe((status) => { if (status === "SUBSCRIBED") ring(); });
    });
    const app = AppState.addEventListener("change", (next) => { if (next === "active") ring(); });
    return () => {
      live = false;
      clearTimeout(timer);
      app.remove();
      stopAlerts();
      setArrivalHandler(null);
      if (channel) void supabase.removeChannel(channel);
      resetChats();
    };
  }, [toast]);
  return null;
}
