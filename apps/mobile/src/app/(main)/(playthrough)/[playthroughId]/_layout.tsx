import { Stack } from "expo-router";

export default function PlaythroughIdLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "ios_from_right",
      }}
    >
      <Stack.Screen name="finish" />
    </Stack>
  );
}
