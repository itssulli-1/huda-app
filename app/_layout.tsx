import * as SplashScreen from "expo-splash-screen";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StartupSplash } from "@/components/StartupSplash";
import { colors } from "@/constants/theme";
import { useAppStore } from "@/store/useAppStore";

void SplashScreen.preventAutoHideAsync().catch(() => null);

export default function RootLayout() {
  const hydrated = useAppStore((state) => state.hydrated);
  const setHydrated = useAppStore((state) => state.setHydrated);
  const [nativeSplashHidden, setNativeSplashHidden] = useState(false);
  const [showStartupSplash, setShowStartupSplash] = useState(true);

  useEffect(() => {
    const persistApi = useAppStore.persist;
    if (persistApi.hasHydrated()) {
      setHydrated(true);
      return;
    }

    const unsubscribe = persistApi.onFinishHydration(() => {
      setHydrated(true);
    });

    return unsubscribe;
  }, [setHydrated]);

  useEffect(() => {
    if (!hydrated || nativeSplashHidden) {
      return;
    }

    let active = true;

    SplashScreen.hideAsync()
      .catch(() => null)
      .finally(() => {
        if (active) {
          setNativeSplashHidden(true);
        }
      });

    return () => {
      active = false;
    };
  }, [hydrated, nativeSplashHidden]);

  const handleSplashFinish = useCallback(() => {
    setShowStartupSplash(false);
  }, []);

  if (!nativeSplashHidden || showStartupSplash) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <StartupSplash onFinish={handleSplashFinish} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTintColor: colors.text,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="reflection" options={{ title: "Reflection" }} />
        <Stack.Screen name="settings" options={{ title: "Settings & Export" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
