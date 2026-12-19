import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { Failure, Mono, RowsSkeleton } from "@/components/app/parts";
import { usePushedScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { getResidentHome, getResidentProfile, quoteResidentPurchase, startResidentPurchase, type QuoteResidentPurchaseOutput } from "@/lib/api.gen";
import { kes } from "@/lib/format";
import { endSessionIfRefused } from "@/lib/session";
import { failureMessage, useApi } from "@/lib/use-api";

const QUICK = [100, 200, 500, 1000];
const MIN = 10;
const MAX = 150000;
const newRequestId = () => `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export default function BuyScreen() {
  const padding = usePushedScreenInsets();
  const params = useLocalSearchParams<{ meter?: string }>();
  const { data, error, reload } = useApi(getResidentHome, "load your meters");
  const [meterId, setMeterId] = useState<string | null>(params.meter ?? null);
  const [amountText, setAmountText] = useState("");
  const [phone, setPhone] = useState("");
  const [quote, setQuote] = useState<QuoteResidentPurchaseOutput | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // One id per attempt: a second tap on Pay repeats the same payment, never a new charge.
  const requestId = useRef(newRequestId());

  const amount = Number(amountText.replace(/[,\s]/g, ""));
  const amountOk = Number.isFinite(amount) && amount >= MIN && amount <= MAX;

  useEffect(() => { if (!meterId && data?.meters[0]) setMeterId(data.meters[0].id); }, [data, meterId]);
  useEffect(() => { getResidentProfile().then((p) => setPhone((current) => current || p.phone || "")).catch(() => undefined); }, []);
  useEffect(() => {
    setQuote(null);
    if (!meterId || !amountOk) return;
    let live = true;
    const timer = setTimeout(() => {
      quoteResidentPurchase({ meterId, amount }).then((q) => { if (live) setQuote(q); }).catch(() => undefined);
    }, 350);
    return () => { live = false; clearTimeout(timer); };
  }, [meterId, amount, amountOk]);

  const pay = async () => {
    if (busy || !meterId) return;
    if (!amountOk) { setProblem(`Enter an amount between ${kes(MIN)} and ${kes(MAX)}.`); return; }
    if (phone.replace(/\D/g, "").length < 9) { setProblem("Enter the M-Pesa phone number that will pay."); return; }
    setBusy(true); setProblem(null);
    try {
      const started = await startResidentPurchase({ meterId, amount, phone: phone.trim(), requestId: requestId.current });
      requestId.current = newRequestId();
      router.replace({ pathname: "/purchase/[id]", params: { id: started.id } });
    } catch (e) {
      if (!endSessionIfRefused(e)) setProblem(failureMessage(e, "start the payment"));
    } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        {error && !data ? <Failure message={error} onRetry={reload} /> : null}
        {!data && !error ? <RowsSkeleton rows={3} /> : null}
        {data && data.meters.length === 0 ? <Text className="text-[15px] text-muted-foreground">No meter is linked to you yet. Ask your property manager to assign your unit.</Text> : null}
        {data && data.meters.length > 0 ? (
          <View style={{ gap: 12 }}>
            <Text className="text-[13px] text-muted-foreground">Meter</Text>
            <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
              {data.meters.map((m) => {
                const selected = meterId === m.id;
                return (
                  <Pressable key={m.id} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => setMeterId(m.id)} className={selected ? "min-h-[64px] justify-center rounded-control border-2 border-primary bg-card px-inset" : "min-h-[64px] justify-center rounded-control border-2 border-transparent bg-card px-inset active:opacity-60"}>
                    <Mono size={20}>{m.meterNumber}</Mono>
                    <Text className="text-[13px] text-muted-foreground">{m.type} · {m.unitNumber}, {m.propertyName}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text className="mt-stack text-[13px] text-muted-foreground">Amount in shillings</Text>
            <Input value={amountText} onChangeText={setAmountText} placeholder="0" keyboardType="number-pad" className="text-[28px] font-bold" style={{ minHeight: 64 }} accessibilityLabel="Amount in shillings" />
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {QUICK.map((q) => (
                <Pressable key={q} accessibilityRole="button" accessibilityLabel={kes(q)} onPress={() => setAmountText(String(q))} className="min-h-[44px] min-w-[72px] items-center justify-center rounded-control bg-secondary px-inset active:opacity-60">
                  <Text className="text-[15px] font-semibold">{q.toLocaleString("en-KE")}</Text>
                </Pressable>
              ))}
            </View>
            {quote ? (
              <View className="rounded-control bg-card p-inset" style={{ gap: 4 }}>
                <Text className="text-[17px] font-semibold">{quote.estimatedUnits == null ? `${kes(quote.netAmount)} goes to tokens` : `About ${quote.estimatedUnits} units`}</Text>
                {quote.commissionAmount + quote.vatAmount > 0 && quote.netAmount < quote.totalToPay ? (
                  <Text className="text-[13px] text-muted-foreground">{kes(quote.netAmount)} for tokens after {kes(Math.round((quote.totalToPay - quote.netAmount) * 100) / 100)} service fee and VAT</Text>
                ) : null}
              </View>
            ) : null}

            <Text className="mt-stack text-[13px] text-muted-foreground">M-Pesa phone number</Text>
            <Input value={phone} onChangeText={setPhone} placeholder="07XX XXX XXX" keyboardType="phone-pad" textContentType="telephoneNumber" autoComplete="tel" accessibilityLabel="M-Pesa phone number" />
            {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
            <Button className="mt-stack min-h-[52px]" onPress={pay} disabled={busy}>{busy ? "Sending to M-Pesa…" : amountOk ? `Pay ${kes(amount)} with M-Pesa` : "Pay with M-Pesa"}</Button>
            <Text className="text-[13px] text-muted-foreground">You will get an M-Pesa prompt on that phone. Your token shows here once the payment is confirmed.</Text>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
