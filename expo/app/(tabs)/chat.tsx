import { router } from "expo-router";
import { FlatList, Pressable, RefreshControl, View } from "react-native";

import { Failure, RowsSkeleton, ScreenTitle } from "@/components/app/parts";
import { useTabScreenInsets } from "@/components/app/screen";
import { NotificationPrimer } from "@/components/os/NotificationPrimer";
import { Text } from "@/components/ui/Text";
import { refreshChats, useChats } from "@/lib/chat";
import { shortWhen } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";

export default function ChatsScreen() {
  const c = useThemeColors();
  const padding = useTabScreenInsets();
  const { chats, error, loading } = useChats();
  return (
    <>
      <FlatList
        className="flex-1 bg-background"
        contentContainerStyle={padding}
        data={chats ?? []}
        keyExtractor={(chat) => chat.id}
        refreshControl={<RefreshControl refreshing={loading && !!chats} onRefresh={refreshChats} tintColor={c.primary} />}
        ListHeaderComponent={
          <View>
            <ScreenTitle title="Chat" />
            {error && !chats ? <Failure message={error} onRetry={refreshChats} /> : undefined}
            {!chats && !error ? <RowsSkeleton rows={4} /> : undefined}
          </View>
        }
        ListEmptyComponent={chats ? <Text className="text-[15px] text-muted-foreground">Groups for your property and chats with your vendor appear here once you are added to one.</Text> : undefined}
        renderItem={({ item }) => {
          const unread = item.unread > 0;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={unread ? `${item.title}, ${item.unread} unread` : item.title}
              onPress={() => router.push({ pathname: "/chat/[id]", params: { id: item.id } })}
              className="min-h-[64px] flex-row items-center gap-item border-b-hairline border-border py-item active:opacity-60"
            >
              <View className="flex-1" style={{ gap: 2 }}>
                <Text className={unread ? "text-[17px] font-bold" : "text-[17px] font-semibold"} numberOfLines={1}>{item.title}</Text>
                <Text className={unread ? "text-[15px] text-foreground" : "text-[15px] text-muted-foreground"} numberOfLines={1}>
                  {item.lastMessage ?? (item.muted ? "Alerts muted" : "No messages yet")}
                </Text>
              </View>
              <View className="items-end" style={{ gap: 4 }}>
                {item.lastMessageAt ? <Text className="text-[13px] text-muted-foreground">{shortWhen(item.lastMessageAt)}</Text> : null}
                {unread ? (
                  <View className="min-w-[22px] items-center rounded-full bg-primary px-[6px] py-[2px]">
                    <Text className="text-[13px] font-semibold text-primary-foreground">{item.unread > 99 ? "99+" : String(item.unread)}</Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        }}
      />
      <NotificationPrimer
        when={!!chats && chats.length > 0}
        symbol="bell.badge"
        title="Know when a message arrives"
        body="SmatraPay can show an alert for new chat messages while the app is in the background."
      />
    </>
  );
}
