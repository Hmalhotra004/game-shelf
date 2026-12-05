import { Stack } from "expo-router";

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "ios_from_right" }}>
      <Stack.Screen name="about" />
      <Stack.Screen name="accounts" />
      <Stack.Screen name="lists" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="stats" />
      <Stack.Screen name="wishlist" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
