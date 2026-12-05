import { Stack } from "expo-router";

export default function PlaythroughLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "ios_from_right",
      }}
    >
      <Stack.Screen name="[playthroughId]" />
    </Stack>
  );
}
