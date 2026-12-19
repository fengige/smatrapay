import { router } from "expo-router";
import { FlatList, RefreshControl, View } from "react-native";

import { Failure, PaymentRow, RowsSkeleton, ScreenTitle } from "@/components/app/parts";
import { useTabScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { listResidentPurchases } from "@/lib/api.gen";
import { useThemeColors } from "@/lib/theme";
import { useApi } from "@/lib/use-api";

export default function PaymentsScreen() {
  const c = useThemeColors();
  const padding = useTabScreenInsets();
  const { data, error, loading, reload } = useApi(listResidentPurchases, "load your payments");
  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={padding}
      data={data?.purchases ?? []}
      keyExtractor={(p) => p.id}
      refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={c.primary} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle title="Payments" />
          {error && !data ? <Failure message={error} onRetry={reload} /> : undefined}
          {!data && !error ? <RowsSkeleton rows={6} /> : undefined}
        </View>
      }
      ListEmptyComponent={
        data ? (
          <View className="items-start" style={{ gap: 12 }}>
            <Text className="text-[15px] text-muted-foreground">Every token you buy is kept here with its M-Pesa receipt.</Text>
            <Button onPress={() => router.push("/buy")}>Buy tokens</Button>
          </View>
        ) : undefined
      }
      renderItem={({ item }) => (
        <PaymentRow amount={item.amount} meterNumber={item.meterNumber} status={item.status} at={item.createdAt} onPress={() => router.push({ pathname: "/purchase/[id]", params: { id: item.id } })} />
      )}
    />
  );
}
