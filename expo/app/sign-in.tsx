import { Image } from "expo-image";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { signIn } from "@/lib/session";
import { space } from "@/lib/theme";
import { failureMessage } from "@/lib/use-api";

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const submit = async () => {
    if (busy) return;
    if (!username.trim() || !password) { setError("Enter your username and password."); return; }
    if (needsCode && !/^\d{6}$/.test(code.trim())) { setError("Enter the 6-digit code from your authenticator app."); return; }
    setBusy(true);
    setError(null);
    try {
      const result = await signIn(username.trim(), password, needsCode ? code.trim() : undefined);
      if (result.codeRequired) setNeedsCode(true);
    } catch (e) {
      setError(failureMessage(e, "sign you in"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, flexGrow: 1, justifyContent: "center", paddingHorizontal: space.margin, paddingTop: insets.top + space.group, paddingBottom: insets.bottom + space.group }}
      >
        <Image source={require("../assets/icon.png")} style={{ width: 72, height: 72, borderRadius: 16 }} contentFit="cover" accessibilityLabel="SmatraPay" />
        <Text accessibilityRole="header" className="mt-inset text-[34px] font-bold" style={{ lineHeight: 41 }}>Your meter,{"\n"}topped up.</Text>
        <Text className="mt-stack text-[17px] text-muted-foreground">Sign in with your SmatraPay resident account.</Text>

        <View className="mt-group" style={{ gap: 12 }}>
          <Input
            placeholder="Username or email" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false}
            textContentType="username" autoComplete="username" keyboardType="email-address" returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()} editable={!needsCode} accessibilityLabel="Username or email"
          />
          <Input
            ref={passwordRef} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry
            textContentType="password" autoComplete="current-password" returnKeyType="go" onSubmitEditing={submit}
            editable={!needsCode} accessibilityLabel="Password"
          />
          {needsCode ? (
            <Input
              placeholder="6-digit authenticator code" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6}
              textContentType="oneTimeCode" autoComplete="one-time-code" autoFocus accessibilityLabel="Authenticator code"
            />
          ) : null}
          {error ? <Text className="text-[15px] text-destructive" accessibilityLiveRegion="polite">{error}</Text> : null}
          <Button className="mt-stack min-h-[52px]" onPress={submit} disabled={busy}>{busy ? "Signing in…" : needsCode ? "Verify and sign in" : "Sign in"}</Button>
          {needsCode ? <Button variant="ghost" onPress={() => { setNeedsCode(false); setCode(""); setError(null); }}>Use a different account</Button> : null}
        </View>
        <Text className="mt-group text-[13px] text-muted-foreground">Accounts are created by your property manager. Forgot your password? Reset it at apps.smatrapay.com.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
