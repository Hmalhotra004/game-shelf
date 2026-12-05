import { useSession } from "@/hooks/useSession";
import { Redirect, Stack } from "expo-router";

export default function MainLayout() {
  const { session, isPending } = useSession();

  if (isPending) return null;

  if (!session) return <Redirect href="/(auth)/login" />;

  if (!session.user.emailVerified)
    return <Redirect href="/(auth)/email-verification" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="(collection)" />
      <Stack.Screen name="(completion)" />
      <Stack.Screen name="(playthrough)" />
      <Stack.Screen name="(profile)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
