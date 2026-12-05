import { Stack } from "expo-router";

export default function CollectionIdLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "ios_from_right" }}>
      <Stack.Screen name="casual-sessions" />
      <Stack.Screen name="edit-images" />
      <Stack.Screen name="edit" />
      <Stack.Screen name="index" />
      <Stack.Screen name="manage-dlcs" />
      <Stack.Screen name="manage-micro" />
      <Stack.Screen name="trophies" />
    </Stack>
  );
}
