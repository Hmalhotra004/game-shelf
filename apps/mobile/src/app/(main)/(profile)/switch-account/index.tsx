import Header from "@/components/Header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ScreenWrapper from "@/components/ui/screen-wrapper";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { authClient } from "@/lib/authClient";
import { cn } from "@/lib/utils";
import { getCurrentSessionsQueryOptions } from "@repo/utils/queries/user";
import { useCollectionFilterStore } from "@repo/utils/store/useCollectionFilterStore";
import { useCompletionFilterStore } from "@repo/utils/store/useCompletionFilterStore";
import { usePlaythroughFilterStore } from "@repo/utils/store/usePlaythroughFilterStore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

const SwitchAccount = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: current } = authClient.useSession();

  const resetCollectionFilters = useCollectionFilterStore((s) => s.reset);
  const resetPlaythroughFilters = usePlaythroughFilterStore((s) => s.reset);
  const resetCompletionFilters = useCompletionFilterStore((s) => s.reset);

  const { data: sessions, isLoading } = useQuery(
    getCurrentSessionsQueryOptions(authClient, current?.user.id),
  );

  const switchTo = async (sessionToken: string) => {
    const res = await authClient.multiSession.setActive({ sessionToken });
    if (res.error) return;
    queryClient.clear();

    resetCollectionFilters();
    resetPlaythroughFilters();
    resetCompletionFilters();

    router.dismissTo("/(main)/(tabs)");
  };

  return (
    <View className="flex-1">
      <Header />

      <ScreenWrapper paddingTop={16}>
        <View className="gap-3 flex-1">
          {isLoading ? (
            <View className="gap-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <View
                  key={idx}
                  className="rounded-2xl border-border border p-4"
                >
                  <View className="flex-row items-center gap-2">
                    <Skeleton className="size-14 rounded-full" />
                    <View className="gap-1">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-28" />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            sessions?.map((s) => {
              const isActive = s.session.token === current?.session.token;

              return (
                <Pressable
                  key={s.session.token}
                  onPress={() => !isActive && switchTo(s.session.token)}
                  disabled={isActive}
                  className={cn(
                    "rounded-2xl border border-border bg-card p-4 active:bg-muted",
                    isActive && "border-primary",
                  )}
                >
                  <View className="flex-row items-center gap-2">
                    <Avatar
                      alt={s.user?.name ?? "Profile"}
                      className="size-14"
                    >
                      {s.user?.image ? (
                        <AvatarImage source={{ uri: s.user.image }} />
                      ) : null}
                      <AvatarFallback>
                        <Text className="text-xl font-semibold">
                          {(s.user?.name ?? s.user?.email ?? "?")
                            .slice(0, 2)
                            .toUpperCase()}
                        </Text>
                      </AvatarFallback>
                    </Avatar>

                    <View>
                      <Text className="font-semibold">{s.user.name}</Text>
                      <Text className="text-sm text-muted-foreground">
                        {s.user.email}
                      </Text>
                      {isActive ? (
                        <Text className="text-xs text-primary">Active</Text>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}

          <Button
            onPress={() =>
              router.push({
                pathname: "/(main)/(profile)/switch-account/login",
              })
            }
            className="mt-auto"
          >
            <Text>Add another account</Text>
          </Button>
        </View>
      </ScreenWrapper>
    </View>
  );
};

export default SwitchAccount;
