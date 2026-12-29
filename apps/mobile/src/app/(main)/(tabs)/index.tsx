import Header from "@/components/Header";
import RecentActivityCard from "@/components/home/HomeActivity";
import OnHoldCard from "@/components/home/OnHoldCard";
import OverviewTitles from "@/components/home/OverviewTitles";
import PickNextCard from "@/components/home/PickNextCard";
import WeeklyPlaytimeChart from "@/components/home/WeeklyPlayTimeChart";
import ScreenWrapper from "@/components/ui/screen-wrapper";
import { useUserId } from "@/hooks/useUserId";
import { useSplashStore } from "@/store/useSplashStore";
import { StatsQueryKeys } from "@repo/utils/queries/stats";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";

const HomePage = () => {
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();
  const userId = useUserId();

  const hideSplash = useSplashStore((s) => s.hide);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await queryClient.refetchQueries({
        queryKey: StatsQueryKeys.homeStats(userId!),
      });
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, userId]);

  return (
    <View
      className="flex-1"
      onLayout={() => requestAnimationFrame(hideSplash)}
    >
      <Header />

      <ScreenWrapper paddingTop={16}>
        <ScrollView
          contentContainerClassName="gap-3 pb-24"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
        >
          <OverviewTitles />

          <WeeklyPlaytimeChart />

          <RecentActivityCard />

          <OnHoldCard />

          <PickNextCard />
        </ScrollView>
      </ScreenWrapper>
    </View>
  );
};

export default HomePage;
