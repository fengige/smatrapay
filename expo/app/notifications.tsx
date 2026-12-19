import { useEffect } from "react";
import { FlatList, View } from "react-native";

import { Failure, RowsSkeleton } from "@/components/app/parts";
import { usePushedScreenInsets } from "@/components/app/screen";
import { Text } from "@/components/ui/Text";
import { listResidentNotifications, markResidentNotificationsRead } from "@/lib/api.gen";
import { dateTime } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function NotificationsScreen() {
  const padding = usePushedScreenInsets();
  const { data, error, reload } = useApi(listResidentNotifications, "load your notifications");
  const hasUnread = data?.notifications.some((n) => !n.readAt) ?? false;
  // Opening the list is reading it; rows keep their unread mark until the next visit.
  useEffect(() => { if (hasUnread) void markResidentNotificationsRead().catch(() => undefined); }, [hasUnread]);
  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      data={data?.notifications ?? []}
      keyExtractor={(n) => n.id}
      ListHeaderComponent={error && !data ? <Failure message={error} onRetry={reload} /> : !data ? <RowsSkeleton rows={5} /> : undefined}
      ListEmptyComponent={data ? <Text className="text-[15px] text-muted-foreground">News about your payments, tokens and requests will arrive here.</Text> : undefined}
      renderItem={({ item }) => (
        <View className="min-h-[64px] flex-row gap-item border-b-hairline border-border py-item">
          <View className={item.readAt ? "mt-[7px] h-[8px] w-[8px] rounded-full bg-transparent" : "mt-[7px] h-[8px] w-[8px] rounded-full bg-primary"} />
          <View className="flex-1" style={{ gap: 2 }}>
            <Text className={item.readAt ? "text-[17px]" : "text-[17px] font-semibold"}>{item.title}</Text>
            {item.message ? <Text className="text-[15px] text-muted-foreground">{item.message}</Text> : null}
            <Text className="text-[13px] text-muted-foreground">{dateTime(item.createdAt)}</Text>
          </View>
        </View>
      )}
    />
  );
}
