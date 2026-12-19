import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { Failure, Mono, RowsSkeleton } from "@/components/app/parts";
import { usePushedScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { createResidentRequest, getResidentHome } from "@/lib/api.gen";
import { endSessionIfRefused } from "@/lib/session";
import { failureMessage, useApi } from "@/lib/use-api";

const ISSUES = ["Meter Not Working", "Token Not Accepted", "Meter Display Fault", "Low Battery", "Payment/Token Problem", "Installation Problem", "Other"];
const URGENCY = [{ value: "low", label: "Can wait" }, { value: "medium", label: "Soon" }, { value: "high", label: "Urgent" }] as const;

function Choice({ label, selected, onPress, children }: { label: string; selected: boolean; onPress: () => void; children?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={label} onPress={onPress} className={selected ? "min-h-[44px] justify-center rounded-control bg-primary px-inset" : "min-h-[44px] justify-center rounded-control bg-secondary px-inset active:opacity-60"}>
      {children ?? <Text className={selected ? "text-[15px] font-semibold text-primary-foreground" : "text-[15px] text-foreground"}>{label}</Text>}
    </Pressable>
  );
}

export default function NewRequestScreen() {
  const padding = usePushedScreenInsets();
  const toast = useToast();
  const { data, error, reload } = useApi(getResidentHome, "load your meters");
  const [meterId, setMeterId] = useState<string | null>(null);
  const [issue, setIssue] = useState(ISSUES[0] ?? "Other");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => { if (!meterId && data?.meters[0]) setMeterId(data.meters[0].id); }, [data, meterId]);

  const send = async () => {
    if (busy || !meterId) return;
    if (description.trim().length < 5) { setProblem("Describe what is wrong in a few words."); return; }
    setBusy(true); setProblem(null);
    try {
      const created = await createResidentRequest({ meterId, issueType: issue, priority, description: description.trim() });
      toast.show({ message: `Request ${created.requestNumber} sent` });
      router.back();
    } catch (e) {
      if (!endSessionIfRefused(e)) setProblem(failureMessage(e, "send your request"));
    } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        {error && !data ? <Failure message={error} onRetry={reload} /> : null}
        {!data && !error ? <RowsSkeleton rows={3} /> : null}
        {data && data.meters.length === 0 ? <Text className="text-[15px] text-muted-foreground">You need a linked meter before you can report a problem. Ask your property manager to assign your unit.</Text> : null}
        {data && data.meters.length > 0 ? (
          <View style={{ gap: 12 }}>
            <Text className="text-[13px] text-muted-foreground">Meter</Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }} accessibilityRole="radiogroup">
              {data.meters.map((m) => (
                <Choice key={m.id} label={`Meter ${m.meterNumber}`} selected={meterId === m.id} onPress={() => setMeterId(m.id)}>
                  <Mono size={15} color={meterId === m.id ? "#ffffff" : undefined}>{m.meterNumber}</Mono>
                </Choice>
              ))}
            </View>
            <Text className="mt-stack text-[13px] text-muted-foreground">What is wrong?</Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }} accessibilityRole="radiogroup">
              {ISSUES.map((i) => <Choice key={i} label={i} selected={issue === i} onPress={() => setIssue(i)} />)}
            </View>
            <Text className="mt-stack text-[13px] text-muted-foreground">How urgent?</Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }} accessibilityRole="radiogroup">
              {URGENCY.map((u) => <Choice key={u.value} label={u.label} selected={priority === u.value} onPress={() => setPriority(u.value)} />)}
            </View>
            <Text className="mt-stack text-[13px] text-muted-foreground">Details</Text>
            <Input value={description} onChangeText={setDescription} placeholder="What happened, and since when?" multiline className="min-h-[120px]" textAlignVertical="top" accessibilityLabel="Details" />
            {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
            <Button className="mt-stack min-h-[52px]" onPress={send} disabled={busy}>{busy ? "Sending…" : "Send request"}</Button>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
