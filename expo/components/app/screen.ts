import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

/** Content padding for a tab's scroll view: under the status bar, clear of the tab bar. */
export function useTabScreenInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return { ...readable, paddingTop: insets.top + space.inset, paddingHorizontal: space.margin, paddingBottom: Math.max(clearance, insets.bottom) + space.group } as const;
}

/** Content padding for a pushed screen with a native header. */
export function usePushedScreenInsets() {
  const insets = useSafeAreaInsets();
  return { ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group } as const;
}
