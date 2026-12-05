import { useSession } from "@/hooks/useSession";
import { Redirect, Stack, useSegments } from "expo-router";

export default function AuthLayout() {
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
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="email-verification" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
