import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Platform, Pressable, Share, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { dateTime, grouped, kes, purchaseStatus } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const mono = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, Menlo, monospace" });

export function Mono({ children, size = 17, color }: { children: string; size?: number; color?: string }) {
  const c = useThemeColors();
  return (
    <Text selectable style={{ fontFamily: mono, fontSize: size, lineHeight: size * 1.3, color: color ?? c.foreground, fontVariant: ["tabular-nums"] }}>
      {children}
    </Text>
  );
}

export function Icon({ name, size = 22, color }: { name: SFSymbol; size?: number; color?: string }) {
  const c = useThemeColors();
  return <SymbolView {...symbolProps(name)} size={size} tintColor={color ?? c.foreground} />;
}

export const meterSymbol = (type: string): SFSymbol => (/water/i.test(type) ? "drop.fill" : /gas/i.test(type) ? "flame.fill" : "bolt.fill");

/** The printed token slip: the one thing this app is opened for. */
export function TokenSlip({ token, meterNumber, units, at }: { token: string; meterNumber: string; units: number | null; at: string }) {
  const c = useThemeColors();
  const share = () => { void Share.share({ message: `SmatraPay token for meter ${meterNumber}: ${grouped(token)}` }).catch(() => undefined); };
  return (
    <View className="rounded-card bg-slip p-inset" style={{ gap: 12 }}>
      <View className="flex-row items-center justify-between">
        <Text className="text-[13px] font-semibold text-slip-foreground">TOKEN · METER {meterNumber}</Text>
        <Text className="text-[13px] text-slip-foreground">{dateTime(at)}</Text>
      </View>
      <Mono size={26} color={c.slipForeground}>{grouped(token)}</Mono>
      <View className="flex-row items-center justify-between">
        <Text className="text-[15px] text-slip-foreground">{units == null ? "Key this into your meter" : `${units} units · key this into your meter`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Share token" onPress={share} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
          <Icon name="square.and.arrow.up" color={c.slipForeground} />
        </Pressable>
      </View>
    </View>
  );
}

export function PaymentRow({ amount, meterNumber, status, at, onPress }: { amount: number; meterNumber: string; status: string; at: string; onPress: () => void }) {
  const failed = status === "payment_failed";
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[64px] flex-row items-center gap-item border-b-hairline border-border py-item active:opacity-60">
      <View className="flex-1" style={{ gap: 2 }}>
        <Text className="text-[17px] font-semibold">{kes(amount)}</Text>
        <Text className="text-[13px] text-muted-foreground">Meter {meterNumber} · {dateTime(at)}</Text>
      </View>
      <Text className={failed ? "text-[13px] font-semibold text-destructive" : status === "vended" ? "text-[13px] font-semibold text-foreground" : "text-[13px] font-semibold text-primary"}>{purchaseStatus(status)}</Text>
      <Icon name="chevron.right" size={16} />
    </Pressable>
  );
}

/** Shape of the rows that are coming, while a request is on its way. */
export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={{ gap: 12 }} accessibilityLabel="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="h-[64px] rounded-control bg-muted" />
      ))}
    </View>
  );
}

export function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="items-start rounded-card bg-card p-inset" style={{ gap: 12 }}>
      <Text className="text-[15px]">{message}</Text>
      <Button variant="tinted" onPress={onRetry}>Try again</Button>
    </View>
  );
}

export function ScreenTitle({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View className="mb-inset flex-row items-end justify-between">
      <Text accessibilityRole="header" className="text-[34px] font-bold" style={{ lineHeight: 41 }}>{title}</Text>
      {right}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return <Text accessibilityRole="header" className="mb-item mt-group text-[22px] font-bold">{children}</Text>;
}
