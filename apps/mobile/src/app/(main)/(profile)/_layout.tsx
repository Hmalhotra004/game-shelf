import { useSession } from "@/hooks/useSession";
import { Redirect, Stack } from "expo-router";

export default function ProfileLayout() {
  const { session, isPending } = useSession();

  if (isPending) return null;

  if (!session) return <Redirect href={{ pathname: "/(auth)/login" }} />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: "ios_from_right" }}>
      <Stack.Screen name="profile" />
      <Stack.Screen name="about" />
    </Stack>
  );
}
