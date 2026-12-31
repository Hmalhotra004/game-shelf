import Header from "@/components/Header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ScreenWrapper from "@/components/ui/screen-wrapper";
import { Text } from "@/components/ui/text";
import { useConfirmSheet } from "@/hooks/useConfirmSheet";
import { useUserId } from "@/hooks/useUserId";
import { authClient } from "@/lib/authClient";
import { MENU } from "@/lib/profileMenu";
import { THEME } from "@/lib/theme";
import { useSplashStore } from "@/store/useSplashStore";
import { useThemeStore } from "@/store/useThemeStore";
import { UserQueryKeys } from "@repo/utils/queries/user";
import { useCollectionFilterStore } from "@repo/utils/store/useCollectionFilterStore";
import { useCompletionFilterStore } from "@repo/utils/store/useCompletionFilterStore";
import { usePlaythroughFilterStore } from "@repo/utils/store/usePlaythroughFilterStore";
import { useQueryClient } from "@tanstack/react-query";
import * as Application from "expo-application";
import { useRouter } from "expo-router";
import { ChevronRightIcon, LogOutIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

const Profile = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const theme = useThemeStore((s) => s.theme);
  const showSplash = useSplashStore((s) => s.show);

  const userId = useUserId();

  const { data: session } = authClient.useSession();

  const resetCollectionFilters = useCollectionFilterStore((s) => s.reset);
  const resetPlaythroughFilters = usePlaythroughFilterStore((s) => s.reset);
  const resetCompletionFilters = useCompletionFilterStore((s) => s.reset);

  const [LogoutSheet, confirmLogout] = useConfirmSheet(
    "Log out?",
    "You'll need to sign in again to access your shelf.",
    "Logout",
    "destructive",
  );

  const user = session?.user;
  const initials = (user?.name ?? user?.email ?? "?").slice(0, 2).toUpperCase();

  const logout = async () => {
    showSplash();
    const token = session?.session.token;

    if (!token) {
      await authClient.signOut();
      return;
    }

    // list before revoking, while the active session is still valid
    const list = await authClient.multiSession.listDeviceSessions();
    const next = list.data?.find((s) => s.session.token !== token);

    const revoked = await authClient.multiSession.revoke({
      sessionToken: token,
    });
    if (revoked.error) return;

    queryClient.removeQueries({ queryKey: UserQueryKeys.allUserId(userId!) });
    resetCollectionFilters();
    resetPlaythroughFilters();
    resetCompletionFilters();

    if (next) {
      const res = await authClient.multiSession.setActive({
        sessionToken: next.session.token,
      });
      router.dismissTo({ pathname: "/(main)/(tabs)" });
      if (!res.error) return;
    }

    // no other account, or switching failed: clear everything
    await authClient.signOut();
  };

  const onLogoutPress = async () => {
    const ok = await confirmLogout();
    if (!ok) return;

    logout();
  };

  return (
    <View className="flex-1">
      <Header />

      <ScreenWrapper>
        <View className="flex-1 gap-6">
          <View className="items-center gap-3">
            <Avatar
              alt={user?.name ?? "Profile"}
              className="size-24"
            >
              {user?.image ? (
                <AvatarImage source={{ uri: user.image }} />
              ) : null}
              <AvatarFallback>
                <Text className="text-2xl font-semibold">{initials}</Text>
              </AvatarFallback>
            </Avatar>

            <View className="items-center">
              {user?.name ? (
                <Text className="text-lg font-semibold">{user.name}</Text>
              ) : null}
              <Text className="text-sm text-muted-foreground">
                {user?.email}
              </Text>
            </View>
          </View>

          {/* Menu */}
          <View className="overflow-hidden rounded-2xl border border-border bg-card">
            {MENU.map(({ label, icon: Icon, href }, i) => (
              <Pressable
                key={label}
                onPress={() => router.push(href)}
                className={`flex-row items-center gap-3 px-4 py-4 active:bg-muted ${
                  i !== MENU.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <View className="size-9 items-center justify-center rounded-lg bg-primary/10">
                  <Icon
                    size={18}
                    color={THEME[theme].primary}
                  />
                </View>
                <Text className="flex-1 text-base">{label}</Text>
                <ChevronRightIcon
                  size={18}
                  color={THEME[theme].mutedForeground}
                />
              </Pressable>
            ))}
          </View>

          {/* Logout + version */}
          <View className="mt-auto gap-4 pb-4">
            <Button
              variant="destructive"
              onPress={onLogoutPress}
            >
              <LogOutIcon
                size={16}
                color={THEME[theme].primary}
              />
              <Text>Logout</Text>
            </Button>

            <Text className="text-center text-xs text-muted-foreground">
              Version {Application.nativeApplicationVersion} (
              {Application.nativeBuildVersion})
            </Text>
          </View>
        </View>
      </ScreenWrapper>

      <LogoutSheet />
    </View>
  );
};

export default Profile;
