import { Stack } from "expo-router";

export default function CompletionLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "ios_from_right",
      }}
    >
      <Stack.Screen name="addCompletion" />
    </Stack>
  );
}
