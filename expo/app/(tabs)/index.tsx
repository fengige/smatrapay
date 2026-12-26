import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Failure, Icon, meterSymbol, Mono, PaymentRow, RowsSkeleton, ScreenTitle, SectionTitle, TokenSlip } from "@/components/app/parts";
import { useTabScreenInsets } from "@/components/app/screen";
import { Text } from "@/components/ui/Text";
import { getResidentHome, getResidentPurchase, type GetResidentPurchaseOutput } from "@/lib/api.gen";
import { ago, kes } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useApi } from "@/lib/use-api";

export default function MetersScreen() {
  const c = useThemeColors();
  const padding = useTabScreenInsets();
  const { data, error, loading, reload } = useApi(getResidentHome, "load your meters");
  const [slip, setSlip] = useState<GetResidentPurchaseOutput | null>(null);
  const lastVendedId = data?.recentPurchases.find((p) => p.status === "vended")?.id;

  useEffect(() => {
    if (!lastVendedId) { setSlip(null); return; }
    let live = true;
    getResidentPurchase({ id: lastVendedId }).then((p) => { if (live) setSlip(p); }).catch(() => undefined);
    return () => { live = false; };
  }, [lastVendedId]);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={padding} refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={c.primary} />}>
      <ScreenTitle
        title="My meters"
        right={
          <Pressable accessibilityRole="button" accessibilityLabel={data?.unreadNotifications ? `Notifications, ${data.unreadNotifications} unread` : "Notifications"} onPress={() => router.push("/notifications")} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
            <Icon name={data?.unreadNotifications ? "bell.badge" : "bell"} color={data?.unreadNotifications ? c.primary : c.foreground} size={24} />
          </Pressable>
        }
      />
      {error && !data ? <Failure message={error} onRetry={reload} /> : null}
      {!data && !error ? <RowsSkeleton rows={3} /> : null}
      {data ? (
        <>
          {data.meters.length === 0 ? (
            <View className="rounded-card bg-card p-inset" style={{ gap: 8 }}>
              <Text className="text-[17px] font-semibold">No meter is linked to you yet</Text>
              <Text className="text-[15px] text-muted-foreground">Once your property manager assigns you a unit, its meters appear here ready to top up.</Text>
            </View>
          ) : null}
          {data.meters.map((m) => (
            <Pressable key={m.id} accessibilityRole="button" accessibilityLabel={`Top up ${m.type} meter ${m.meterNumber}`} onPress={() => router.push({ pathname: "/buy", params: { meter: m.id } })} className="min-h-[80px] flex-row items-center gap-item border-b-hairline border-border py-item active:opacity-60">
              <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-primary/15">
                <Icon name={meterSymbol(m.type)} color={c.primary} />
              </View>
              <View className="flex-1" style={{ gap: 2 }}>
                <Mono size={20}>{m.meterNumber}</Mono>
                <Text className="text-[13px] text-muted-foreground">{m.type} · {m.unitNumber}, {m.propertyName}</Text>
                <Text className="text-[13px] text-muted-foreground">{m.lastPurchaseAt ? `Last topped up ${ago(m.lastPurchaseAt)}` : "Not topped up yet"}</Text>
              </View>
              <View className="min-h-[44px] items-center justify-center rounded-control bg-primary px-inset">
                <Text className="text-[15px] font-semibold text-primary-foreground">Top up</Text>
              </View>
            </Pressable>
          ))}

          <Pressable accessibilityRole="button" accessibilityLabel="Token Checker, find a lost token" onPress={() => router.push("/mytokens")} className="min-h-[64px] flex-row items-center gap-item py-item active:opacity-60">
            <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-primary/15">
              <Icon name="magnifyingglass" color={c.primary} />
            </View>
            <View className="flex-1" style={{ gap: 2 }}>
              <Text className="text-[17px] font-semibold">Token Checker</Text>
              <Text className="text-[13px] text-muted-foreground">Lost a token? Find your last three by meter number.</Text>
            </View>
            <Icon name="chevron.right" size={16} />
          </Pressable>

          {slip?.token ? (
            <>
              <SectionTitle>Your last token</SectionTitle>
              <TokenSlip token={slip.token.token} meterNumber={slip.meterNumber} units={slip.token.units} at={slip.createdAt} />
            </>
          ) : null}

          <SectionTitle>Recent payments</SectionTitle>
          {data.recentPurchases.length === 0 ? (
            <Text className="text-[15px] text-muted-foreground">Your token payments will be listed here after your first top up.</Text>
          ) : (
            <>
              {data.recentPurchases.map((p) => (
                <PaymentRow key={p.id} amount={p.amount} meterNumber={p.meterNumber} status={p.status} at={p.createdAt} onPress={() => router.push({ pathname: "/purchase/[id]", params: { id: p.id } })} />
              ))}
              <Text className="mt-item text-[13px] text-muted-foreground">{kes(data.paidThisMonth)} paid this month</Text>
            </>
          )}
        </>
      ) : null}
    </ScrollView>
  );
}
