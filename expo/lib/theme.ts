import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#161b1d",
    card: "#f4f6f6",
    cardForeground: "#161b1d",
    primary: "#b0501a",
    primaryForeground: "#ffffff",
    secondary: "#eef0f0",
    secondaryForeground: "#161b1d",
    muted: "#eef0f0",
    mutedForeground: "#586164",
    destructive: "#be1e1e",
    destructiveForeground: "#ffffff",
    border: "#e4e7e8",
    input: "#eef0f0",
    slip: "#0e5c69",
    slipForeground: "#ffffff",
  },
  dark: {
    background: "#0b1214",
    foreground: "#f0f4f5",
    card: "#151f22",
    cardForeground: "#f0f4f5",
    primary: "#f08e54",
    primaryForeground: "#1a0e06",
    secondary: "#1e2a2e",
    secondaryForeground: "#f0f4f5",
    muted: "#1e2a2e",
    mutedForeground: "#9caaae",
    destructive: "#ff6e64",
    destructiveForeground: "#1e0604",
    border: "#28363a",
    input: "#1e2a2e",
    slip: "#106876",
    slipForeground: "#ffffff",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
