import { router } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";

import { Failure, RowsSkeleton, ScreenTitle } from "@/components/app/parts";
import { useTabScreenInsets } from "@/components/app/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getResidentProfile } from "@/lib/api.gen";
import { signOut } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";
import { useApi } from "@/lib/use-api";

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <View className="min-h-[52px] justify-center border-b-hairline border-border py-stack" style={{ gap: 2 }}>
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
      <Text className="text-[17px]">{value || "Not set"}</Text>
    </View>
  );
}

export default function AccountScreen() {
  const c = useThemeColors();
  const padding = useTabScreenInsets();
  const { data, error, loading, reload } = useApi(getResidentProfile, "load your details");
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState(false);
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={padding} refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={c.primary} />}>
      <ScreenTitle title="Account" />
      {error && !data ? <Failure message={error} onRetry={reload} /> : null}
      {!data && !error ? <RowsSkeleton rows={4} /> : null}
      {data ? (
        <>
          <Field label="Name" value={data.name} />
          <Field label="Username" value={data.username} />
          <Field label="Email" value={data.email} />
          <Field label="Phone" value={data.phone} />
          <Field label="Address" value={data.address} />
          <Button variant="tinted" className="mt-inset" onPress={() => router.push("/edit-profile")}>Edit my details</Button>
        </>
      ) : null}
      {leaveError ? <Text className="mt-group text-[15px] text-destructive" accessibilityLiveRegion="polite">We couldn't sign you out. Check your connection and try again.</Text> : null}
      <Button
        variant="ghost" className={leaveError ? "mt-stack" : "mt-group"} disabled={leaving}
        onPress={() => { setLeaving(true); setLeaveError(false); signOut().catch(() => { setLeaveError(true); setLeaving(false); }); }}
      >{leaving ? "Signing out…" : "Sign out"}</Button>
    </ScrollView>
  );
}
