import AppUpdateGate from "@/components/AppUpdateGate";
import ThemeProvider from "@/providers/ThemeProvider";
import { useThemeStore } from "@/store/useThemeStore";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { DARK_BG, LIGHT_BG } from "@repo/utils/constants";
import { PortalHost } from "@rn-primitives/portal";
import { useTanStackQueryDevTools } from "@rozenite/tanstack-query-plugin";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "nativewind";
import { useMemo } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import SplashOverlay from "@/components/SplashOverlay";
import "../globals.css";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const bg = colorScheme === "dark" ? DARK_BG : LIGHT_BG;

  const themeHydrated = useThemeStore((state) => state.hasHydrated);

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 3,
            retryDelay: (attemptIndex) =>
              Math.min(1000 * 2 ** attemptIndex, 30000),

            staleTime: 1000 * 60 * 10,
            gcTime: 1000 * 60 * 15,

            refetchOnWindowFocus: false,
            refetchOnReconnect: true,

            networkMode: "offlineFirst",
          },

          mutations: {
            retry: 0,
            networkMode: "offlineFirst",
          },
        },
      }),
    [],
  );

  useTanStackQueryDevTools(queryClient);

  if (!themeHydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <KeyboardProvider>
            <BottomSheetModalProvider>
              <SafeAreaProvider>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    animation: "ios_from_right",
                    contentStyle: { backgroundColor: bg },
                  }}
                >
                  <Stack.Screen name="index" />
                  <Stack.Screen name="(auth)" />
                  <Stack.Screen name="(main)" />
                </Stack>

                <Toast />
                <SplashOverlay />
                <AppUpdateGate />
                <PortalHost />
              </SafeAreaProvider>
            </BottomSheetModalProvider>
          </KeyboardProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
