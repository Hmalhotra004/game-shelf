import { queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

import {
  PickNextQuerySchemaType,
  WeekStatsQueryType,
} from "@repo/schemas/schemas/stats";

import {
  getOverViewStatResponse,
  HomeActivityResponse,
  HomeOnHoldResponse,
  HomePickNextResponse,
  WeeklyPlaytimeResponse,
} from "@repo/schemas/types/homeStats";

// Keys
export const StatsQueryKeys = {
  all: (userId: string) => ["Stats", userId] as const,

  homeStats: (userId: string) =>
    [...StatsQueryKeys.all(userId), "homeStats"] as const,

  getOverview: (userId: string) =>
    [...StatsQueryKeys.homeStats(userId), "getOverview"] as const,

  homeActivity: (userId: string) =>
    [...StatsQueryKeys.homeStats(userId), "Activity"] as const,

  getWeeklyPlaytime: (userId: string, params: WeekStatsQueryType) =>
    [...StatsQueryKeys.homeStats(userId), "getWeeklyPlaytime", params] as const,

  homeOnHold: (userId: string) =>
    [...StatsQueryKeys.homeStats(userId), "OnHold"] as const,

  homePickNextAll: (userId: string) =>
    [...StatsQueryKeys.homeStats(userId), "PickNext"] as const,

  homePickNext: (userId: string, exclude?: string) =>
    [...StatsQueryKeys.homeStats(userId), "PickNext", exclude ?? null] as const,
};

export const getOverviewStatsQueryOptions = (
  api: AxiosInstance,
  userId?: string,
) =>
  queryOptions({
    queryKey: StatsQueryKeys.getOverview(userId ?? ""),
    queryFn: async () => {
      const response =
        await api.get<getOverViewStatResponse>(`/stats/getOverview`);

      return response.data;
    },
    enabled: !!userId,
  });

export const getWeeklyPlaytimeStatsQueryOptions = (
  api: AxiosInstance,
  params: WeekStatsQueryType,
  userId?: string,
) =>
  queryOptions({
    queryKey: StatsQueryKeys.getWeeklyPlaytime(userId ?? "", params),
    queryFn: async ({ signal }) => {
      const response = await api.get<WeeklyPlaytimeResponse>(
        `/stats/getWeeklyPlaytime`,
        { params, signal },
      );
      return response.data;
    },
    enabled: !!userId,
  });

export const getPickNextQueryOptions = (
  api: AxiosInstance,
  userId?: string,
  exclude?: string,
) =>
  queryOptions({
    queryKey: StatsQueryKeys.homePickNext(userId ?? "", exclude),
    queryFn: async ({ signal }) => {
      const response = await api.get<HomePickNextResponse>(
        `/stats/getPickNext`,
        {
          params: { exclude } as PickNextQuerySchemaType,
          signal,
        },
      );

      return response.data;
    },
    enabled: !!userId,
  });

export const getHomeActivityQueryOptions = (
  api: AxiosInstance,
  userId?: string,
) =>
  queryOptions({
    queryKey: StatsQueryKeys.homeActivity(userId ?? ""),
    queryFn: async ({ signal }) => {
      const response = await api.get<HomeActivityResponse>(
        `/stats/getHomeActivity`,
        { signal },
      );

      return response.data;
    },
    enabled: !!userId,
  });

export const getHomeOnHoldQueryOptions = (
  api: AxiosInstance,
  userId?: string,
) =>
  queryOptions({
    queryKey: StatsQueryKeys.homeOnHold(userId ?? ""),
    queryFn: async ({ signal }) => {
      const response = await api.get<HomeOnHoldResponse>(
        `/stats/getHomeOnHold`,
        { signal },
      );

      return response.data;
    },
    enabled: !!userId,
  });
