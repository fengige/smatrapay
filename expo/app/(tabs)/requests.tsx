import { router } from "expo-router";
import { FlatList, RefreshControl, View } from "react-native";

import { Failure, RowsSkeleton, ScreenTitle } from "@/components/app/parts";
import { useTabScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { listResidentRequests } from "@/lib/api.gen";
import { dateTime, words } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useApi } from "@/lib/use-api";

const DONE = ["resolved", "closed", "cancelled", "completed"];

export default function RequestsScreen() {
  const c = useThemeColors();
  const padding = useTabScreenInsets();
  const { data, error, loading, reload } = useApi(listResidentRequests, "load your requests");
  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={padding}
      data={data?.requests ?? []}
      keyExtractor={(r) => r.id}
      refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={c.primary} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle title="Requests" />
          <Button className="mb-inset min-h-[52px]" onPress={() => router.push("/new-request")}>Report a meter problem</Button>
          {error && !data ? <Failure message={error} onRetry={reload} /> : undefined}
          {!data && !error ? <RowsSkeleton rows={4} /> : undefined}
        </View>
      }
      ListEmptyComponent={data ? <Text className="text-[15px] text-muted-foreground">Problems you report are tracked here until they are fixed.</Text> : undefined}
      renderItem={({ item }) => (
        <View className="min-h-[64px] border-b-hairline border-border py-item" style={{ gap: 2 }}>
          <View className="flex-row items-center justify-between gap-item">
            <Text className="flex-1 text-[17px] font-semibold">{item.issueType}</Text>
            <Text className={DONE.includes(item.status) ? "text-[13px] font-semibold text-muted-foreground" : "text-[13px] font-semibold text-primary"}>{words(item.status)}</Text>
          </View>
          <Text className="text-[13px] text-muted-foreground">{item.requestNumber} · {dateTime(item.createdAt)}</Text>
          {item.description ? <Text className="text-[15px] text-muted-foreground" numberOfLines={2}>{item.description}</Text> : null}
        </View>
      )}
    />
  );
}
