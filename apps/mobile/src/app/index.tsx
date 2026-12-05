import ScreenWrapper from "@/components/ui/screen-wrapper";
import { useSession } from "@/hooks/useSession";
import { useSplashStore } from "@/store/useSplashStore";
import { useThemeStore } from "@/store/useThemeStore";
import { Image } from "expo-image";
import { Redirect } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View } from "react-native";

const Home = () => {
  const hydrated = useThemeStore((s) => s.hasHydrated);
  const { session, isPending } = useSession();

  // native splash -> index (same image, seamless)
  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync().catch(() => {});
  }, [hydrated]);

  const showSplash = useSplashStore((s) => s.show);
  const hideSplash = useSplashStore((s) => s.hide);

  const ready = hydrated && !isPending;
  const signedIn = !!session?.user.emailVerified;

  useEffect(() => {
    showSplash();
  }, [showSplash]);

  // Going to login or email-verification: nothing else will hide the overlay
  useEffect(() => {
    if (ready && !signedIn) hideSplash();
  }, [ready, signedIn, hideSplash]);

  if (ready) {
    if (!session) return <Redirect href="/(auth)/login" />;
    if (!session.user.emailVerified)
      return <Redirect href="/(auth)/email-verification" />;
    return <Redirect href="/(main)/(tabs)" />;
  }

  return (
    <ScreenWrapper paddingTop={0}>
      <View className="flex-1 items-center justify-center">
        <Image
          source={require("../../assets/images/splash-icon-dark.png")}
          style={{ width: 200, height: 200 }}
        />
      </View>
    </ScreenWrapper>
  );
};

export default Home;
