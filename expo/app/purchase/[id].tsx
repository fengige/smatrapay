import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";

import { Failure, Mono, RowsSkeleton, TokenSlip } from "@/components/app/parts";
import { usePushedScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getResidentPurchase, retryResidentPurchase, type GetResidentPurchaseOutput } from "@/lib/api.gen";
import { dateTime, kes, purchaseSettled, purchaseStatus } from "@/lib/format";
import { endSessionIfRefused } from "@/lib/session";
import { failureMessage } from "@/lib/use-api";

const EXPLAIN: Record<string, string> = {
  initiated: "Sending the request to M-Pesa.",
  pending_payment: "Check your phone and enter your M-Pesa PIN. This page updates by itself.",
  paid: "M-Pesa confirmed your payment. Your token is being issued.",
  vending: "Your token is being issued.",
  vended: "Key the token into your meter to load the units.",
  vend_failed: "Your payment was received but the token has not come through yet. You have not lost your money.",
  payment_failed: "No money was taken. You can try again.",
};

export default function PurchaseScreen() {
  const padding = usePushedScreenInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [purchase, setPurchase] = useState<GetResidentPurchaseOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const settled = purchase ? purchaseSettled(purchase.status) : false;

  useEffect(() => {
    if (!id) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      try {
        const next = await getResidentPurchase({ id });
        if (!live) return;
        setPurchase(next); setError(null);
        // Keep checking the confirmed result while the payment or token is still on its way.
        if (!purchaseSettled(next.status)) timer = setTimeout(load, 3000);
      } catch (e) {
        if (live && !endSessionIfRefused(e)) setError(failureMessage(e, "check this payment"));
      }
    };
    void load();
    return () => { live = false; if (timer) clearTimeout(timer); };
  }, [id, attempt]);

  const retry = async () => {
    if (!id || retrying) return;
    setRetrying(true);
    try { await retryResidentPurchase({ id }); } catch (e) { if (!endSessionIfRefused(e)) setError(failureMessage(e, "get your token")); }
    setRetrying(false); setAttempt((n) => n + 1);
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={padding}>
      {error ? <View className="mb-inset"><Failure message={error} onRetry={() => { setError(null); setAttempt((n) => n + 1); }} /></View> : null}
      {!purchase && !error ? <RowsSkeleton rows={3} /> : null}
      {purchase ? (
        <View style={{ gap: 12 }}>
          <Text className={purchase.status === "payment_failed" ? "text-[13px] font-semibold text-destructive" : "text-[13px] font-semibold text-primary"}>{purchaseStatus(purchase.status).toUpperCase()}</Text>
          <Text accessibilityRole="header" className="text-[34px] font-bold" style={{ lineHeight: 41 }}>{kes(purchase.amount)}</Text>
          <Text className="text-[17px] text-muted-foreground" accessibilityLiveRegion="polite">{purchase.status === "payment_failed" && purchase.error ? purchase.error : EXPLAIN[purchase.status] ?? "We are checking this payment."}</Text>

          {purchase.token ? (
            <View className="mt-stack"><TokenSlip token={purchase.token.token} meterNumber={purchase.meterNumber} units={purchase.token.units} at={purchase.createdAt} /></View>
          ) : null}

          <View className="mt-stack">
            <Row label="Meter"><Mono>{purchase.meterNumber}</Mono></Row>
            <Row label="Paid on"><Text className="text-[17px]">{dateTime(purchase.createdAt)}</Text></Row>
            {purchase.receipt ? <Row label="M-Pesa receipt"><Mono>{purchase.receipt}</Mono></Row> : null}
            {purchase.phone ? <Row label="Paid from"><Text className="text-[17px]">{purchase.phone}</Text></Row> : null}
          </View>

          {purchase.status === "vend_failed" ? <Button className="mt-stack min-h-[52px]" onPress={retry} disabled={retrying}>{retrying ? "Getting your token…" : "Get my token"}</Button> : null}
          {purchase.status === "payment_failed" ? <Button className="mt-stack min-h-[52px]" onPress={() => router.replace("/buy")}>Try again</Button> : null}
          {settled && purchase.status === "vended" ? <Button variant="tinted" className="mt-stack" onPress={() => router.back()}>Done</Button> : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="min-h-[52px] flex-row items-center justify-between gap-item border-b-hairline border-border">
      <Text className="text-[15px] text-muted-foreground">{label}</Text>
      {children}
    </View>
  );
}
