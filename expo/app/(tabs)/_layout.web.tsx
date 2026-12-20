import { Tabs } from "expo-router/js-tabs";
import type { SFSymbol } from "expo-symbols";
import type { ColorValue } from "react-native";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useChats } from "@/lib/chat";
import { symbolProps } from "@/lib/symbols";

const icon = (name: SFSymbol) => ({ color }: { color: ColorValue }) => <SymbolView {...symbolProps(name)} size={22} tintColor={color} />;

export default function TabsLayout() {
  const { unread } = useChats();
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Meters", tabBarIcon: icon("bolt.fill") }} />
      <Tabs.Screen name="payments" options={{ title: "Payments", tabBarIcon: icon("creditcard.fill") }} />
      <Tabs.Screen name="chat" options={{ title: "Chat", tabBarIcon: icon("message.fill"), tabBarBadge: unread > 0 ? (unread > 99 ? "99+" : unread) : undefined }} />
      <Tabs.Screen name="requests" options={{ title: "Requests", tabBarIcon: icon("wrench.fill") }} />
      <Tabs.Screen name="account" options={{ title: "Account", tabBarIcon: icon("person.fill") }} />
    </Tabs>
  );
}
