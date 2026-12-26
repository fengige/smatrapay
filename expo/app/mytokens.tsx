import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from "react-native";

import { Icon, Mono, RowsSkeleton, SectionTitle, TokenSlip } from "@/components/app/parts";
import { usePushedScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { checkTokenMeter, getResidentHome, listCheckedTokens, type CheckTokenMeterOutput, type ListCheckedTokensOutput } from "@/lib/api.gen";
import { dateTime, kes, words } from "@/lib/format";
import { endSessionIfRefused } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";
import { failureMessage } from "@/lib/use-api";

type Meter = NonNullable<CheckTokenMeterOutput["meter"]>;
type Token = ListCheckedTokensOutput["tokens"][number];

const METER_NUMBER = /^[a-zA-Z0-9-]{2,64}$/;

export default function TokenCheckerScreen() {
  const c = useThemeColors();
  const padding = usePushedScreenInsets();
  const [number, setNumber] = useState("");
  const [own, setOwn] = useState<string[]>([]);
  const [meter, setMeter] = useState<Meter | null>(null);
  const [missing, setMissing] = useState(false);
  const [support, setSupport] = useState<CheckTokenMeterOutput["support"] | null>(null);
  const [tokens, setTokens] = useState<Token[] | null>(null);
  const [busy, setBusy] = useState<"search" | "history" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [historyProblem, setHistoryProblem] = useState<string | null>(null);
  // A newer search makes any answer still on its way stale.
  const generation = useRef(0);

  useEffect(() => { getResidentHome().then((h) => setOwn(h.meters.map((m) => m.meterNumber))).catch(() => undefined); }, []);

  const reset = () => {
    generation.current += 1;
    setMeter(null); setTokens(null); setMissing(false); setProblem(null); setHistoryProblem(null); setBusy(null);
  };

  const search = async (value = number) => {
    reset();
    const meterNumber = value.replace(/\s+/g, "");
    if (!METER_NUMBER.test(meterNumber)) {
      setProblem(meterNumber.length < 2 ? "Enter your full meter number." : "Use only letters, numbers and hyphens.");
      return;
    }
    const request = generation.current;
    setBusy("search");
    try {
      const result = await checkTokenMeter({ meterNumber });
      if (request !== generation.current) return;
      setMeter(result.meter); setSupport(result.support); setMissing(!result.meter);
    } catch (e) {
      if (request === generation.current && !endSessionIfRefused(e)) setProblem(failureMessage(e, "check that meter"));
    } finally { if (request === generation.current) setBusy(null); }
  };

  const history = async () => {
    if (!meter) return;
    const request = generation.current;
    setBusy("history"); setHistoryProblem(null); setTokens(null);
    try {
      const result = await listCheckedTokens({ meterNumber: meter.meterNumber });
      if (request === generation.current) setTokens(result.tokens);
    } catch (e) {
      if (request === generation.current && !endSessionIfRefused(e)) setHistoryProblem(failureMessage(e, "load your recent tokens"));
    } finally { if (request === generation.current) setBusy(null); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        <View style={{ gap: 12 }}>
          <Text className="text-[22px] font-bold">Lost your token? Find it here.</Text>
          <Text className="text-[15px] text-muted-foreground">Check your meter number, then see its last three tokens.</Text>
          <Input
            value={number}
            onChangeText={(text) => { reset(); setNumber(text); }}
            placeholder="Meter number"
            maxLength={64}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            returnKeyType="search"
            onSubmitEditing={() => { void search(); }}
            accessibilityLabel="Meter number"
            className="text-[20px] font-semibold"
            style={{ minHeight: 56 }}
          />
          {own.length > 0 ? (
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {own.slice(0, 5).map((m) => (
                <Pressable key={m} accessibilityRole="button" accessibilityLabel={`Use my meter ${m}`} onPress={() => { setNumber(m); void search(m); }} className="min-h-[44px] items-center justify-center rounded-control bg-secondary px-inset active:opacity-60">
                  <Text className="text-[15px] font-semibold">{m}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {problem ? <Text accessibilityRole="alert" className="text-[15px] text-destructive">{problem}</Text> : null}
          <Button className="min-h-[52px]" onPress={() => { void search(); }} disabled={busy === "search"}>{busy === "search" ? "Checking meter…" : "Find my token"}</Button>
        </View>

        {missing ? (
          <View className="mt-group rounded-card bg-card p-inset" style={{ gap: 8 }}>
            <Text className="text-[17px] font-semibold">Meter could not be verified</Text>
            <Text className="text-[15px] text-muted-foreground">Check the number on your meter and try again, or ask the SmatraPay administrator for help.</Text>
            <SupportLinks support={support} />
          </View>
        ) : null}

        {meter ? (
          <View className="mt-group rounded-card bg-card p-inset" style={{ gap: 12 }}>
            <View className="flex-row items-center" style={{ gap: 8 }}>
              <Icon name="checkmark.circle" color={c.primary} />
              <Text className="text-[17px] font-semibold">Meter verified</Text>
            </View>
            <View style={{ gap: 2 }}>
              <Mono size={20}>{meter.meterNumber}</Mono>
              <Text className="text-[13px] text-muted-foreground">{words(meter.type)} meter</Text>
            </View>
            {tokens ? null : <Button className="min-h-[52px]" onPress={() => { void history(); }} disabled={busy === "history"}>{busy === "history" ? "Loading tokens…" : "View Recent Tokens"}</Button>}
          </View>
        ) : null}

        {meter && busy === "history" ? <View className="mt-group"><RowsSkeleton rows={3} /></View> : null}

        {meter && historyProblem ? (
          <View className="mt-group items-start rounded-card bg-card p-inset" style={{ gap: 12 }}>
            <Text className="text-[15px]">{historyProblem}</Text>
            <Button variant="tinted" onPress={() => { void history(); }}>Try again</Button>
            <SupportLinks support={support} />
          </View>
        ) : null}

        {meter && tokens ? (
          <>
            <SectionTitle>Recent tokens</SectionTitle>
            {tokens.length === 0 ? (
              <Text className="text-[15px] text-muted-foreground">No token purchases were found for this meter yet.</Text>
            ) : (
              <View style={{ gap: 16 }}>
                {tokens.map((t, i) => (
                  <View key={`${t.date}-${i}`} style={{ gap: 8 }}>
                    {t.token ? (
                      <TokenSlip token={t.token} meterNumber={t.meterNumber} units={t.units} at={t.date} />
                    ) : (
                      <View className="rounded-card bg-card p-inset" style={{ gap: 4 }}>
                        <Text className="text-[17px] font-semibold">{words(t.status || "no token")}</Text>
                        <Text className="text-[13px] text-muted-foreground">Meter {t.meterNumber} · {dateTime(t.date)}</Text>
                      </View>
                    )}
                    <Text className="text-[13px] text-muted-foreground">
                      {[kes(t.amount), t.unit ? `Unit ${t.unit}` : null, t.reference ? `Ref ${t.reference}` : null].filter(Boolean).join(" · ")}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SupportLinks({ support }: { support: CheckTokenMeterOutput["support"] | null }) {
  if (!support?.email && !support?.phone) return null;
  const { email, phone } = support;
  return (
    <View style={{ gap: 4 }}>
      {phone ? (
        <Pressable accessibilityRole="link" accessibilityLabel={`Call ${phone}`} onPress={() => { void Linking.openURL(`tel:${phone.replace(/[^+\d]/g, "")}`).catch(() => undefined); }} className="min-h-[44px] justify-center active:opacity-60">
          <Text className="text-[15px] font-semibold text-primary">Call {phone}</Text>
        </Pressable>
      ) : null}
      {email ? (
        <Pressable accessibilityRole="link" accessibilityLabel={`Email ${email}`} onPress={() => { void Linking.openURL(`mailto:${email}`).catch(() => undefined); }} className="min-h-[44px] justify-center active:opacity-60">
          <Text className="text-[15px] font-semibold text-primary">Email {email}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
