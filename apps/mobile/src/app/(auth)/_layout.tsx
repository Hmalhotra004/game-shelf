import { useSession } from "@/hooks/useSession";
import { DARK_BG, LIGHT_BG } from "@repo/utils/constants";
import { Redirect, Stack, useSegments } from "expo-router";
import { useColorScheme } from "nativewind";

export default function AuthLayout() {
  const { colorScheme } = useColorScheme();
  const bg = colorScheme === "dark" ? DARK_BG : LIGHT_BG;

  const { session, isPending } = useSession();
  const segments = useSegments();

  if (isPending) return null;

  if (session?.user.emailVerified) return <Redirect href="/(main)/(tabs)" />;

  const onVerifyScreen = segments[segments.length - 1] === "email-verification";

  if (session && !onVerifyScreen)
    return <Redirect href={{ pathname: "/(auth)/email-verification" }} />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "ios_from_right",
        contentStyle: { backgroundColor: bg },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="email-verification" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
