// System notifications for chat messages that arrive while the app is in the background.
// They name the chat only, never the message, and do nothing in Quick view.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const native = Platform.OS === "ios" || Platform.OS === "android";
const CHANNEL = "chat";
const handled = new Set<string>();

/** Opens the chat when its notification is tapped, including the tap that launched the app. */
export function startChatAlerts(open: (chatId: string) => void): () => void {
  if (!native) return () => undefined;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  if (Platform.OS === "android") {
    void Notifications.setNotificationChannelAsync(CHANNEL, { name: "Chat messages", importance: Notifications.AndroidImportance.HIGH });
  }
  const onResponse = (response: Notifications.NotificationResponse) => {
    const key = `${response.notification.request.identifier}|${response.notification.date}`;
    if (handled.has(key)) return;
    handled.add(key);
    const chatId = response.notification.request.content.data?.["chatId"];
    if (typeof chatId === "string") open(chatId);
  };
  const subscription = Notifications.addNotificationResponseReceivedListener(onResponse);
  const last = Notifications.getLastNotificationResponse();
  if (last) onResponse(last);
  return () => subscription.remove();
}

/** One notification per chat: a second message replaces the first. Silent until the resident allows notifications. */
export async function alertChat(chatId: string, title: string): Promise<void> {
  if (!native) return;
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;
  await Notifications.scheduleNotificationAsync({
    identifier: `chat-${chatId}`,
    content: { title, body: "Open SmatraPay to read it.", data: { chatId } },
    trigger: Platform.OS === "android" ? { channelId: CHANNEL } : null,
  });
}

export function clearChatAlert(chatId: string) {
  if (native) void Notifications.dismissNotificationAsync(`chat-${chatId}`).catch(() => undefined);
}
