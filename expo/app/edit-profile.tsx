import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { Failure, RowsSkeleton } from "@/components/app/parts";
import { usePushedScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { getResidentProfile, updateResidentProfile } from "@/lib/api.gen";
import { endSessionIfRefused } from "@/lib/session";
import { failureMessage, useApi } from "@/lib/use-api";

export default function EditProfileScreen() {
  const padding = usePushedScreenInsets();
  const toast = useToast();
  const { data, error, reload } = useApi(getResidentProfile, "load your details");
  const [form, setForm] = useState<{ name: string; phone: string; address: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => { if (data && !form) setForm({ name: data.name ?? "", phone: data.phone ?? "", address: data.address ?? "" }); }, [data, form]);

  const save = async () => {
    if (!form || busy) return;
    if (form.name.trim().length < 2) { setProblem("Enter your name."); return; }
    setBusy(true); setProblem(null);
    try {
      await updateResidentProfile({ name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() });
      toast.show({ message: "Your details are saved" });
      router.back();
    } catch (e) {
      if (!endSessionIfRefused(e)) setProblem(failureMessage(e, "save your details"));
    } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        {error && !data ? <Failure message={error} onRetry={reload} /> : null}
        {!form && !error ? <RowsSkeleton rows={3} /> : null}
        {form ? (
          <View style={{ gap: 12 }}>
            <Text className="text-[13px] text-muted-foreground">Name</Text>
            <Input value={form.name} onChangeText={(name) => setForm({ ...form, name })} textContentType="name" autoComplete="name" accessibilityLabel="Name" />
            <Text className="text-[13px] text-muted-foreground">Phone</Text>
            <Input value={form.phone} onChangeText={(phone) => setForm({ ...form, phone })} keyboardType="phone-pad" textContentType="telephoneNumber" autoComplete="tel" accessibilityLabel="Phone" />
            <Text className="text-[13px] text-muted-foreground">Address</Text>
            <Input value={form.address} onChangeText={(address) => setForm({ ...form, address })} textContentType="fullStreetAddress" accessibilityLabel="Address" />
            {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
            <Button className="mt-stack min-h-[52px]" onPress={save} disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
