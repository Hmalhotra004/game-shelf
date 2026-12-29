import { GameBasicInfoQuerySchemaType } from "@repo/schemas/schemas/user";
import { GameType } from "@repo/schemas/types/index";
import { GetGameBasicInfoType, GetGamesType } from "@repo/schemas/types/user";
import { queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

export const UserQueryKeys = {
  all: (userId: string) => ["User", userId] as const,

  allUserId: (userId: string) => [userId] as const,

  getCollection: (userId: string, search?: string) =>
    [...UserQueryKeys.all(userId), "getCollection", search] as const,

  getGameInfo: (userId: string, id: string, gameType: GameType) =>
    [...UserQueryKeys.all(userId), "getGameInfo", id, gameType] as const,

  getCurrentSessions: (userId: string) =>
    [...UserQueryKeys.all(userId), "getCurrentSessions"] as const,
};

export const userGetCollectionQueryOptions = (
  api: AxiosInstance,
  enabled: boolean,
  userId?: string,
  search?: string,
) =>
  queryOptions({
    queryKey: UserQueryKeys.getCollection(userId ?? "", search),
    queryFn: async () => {
      const response = await api.get<GetGamesType>(`/user/getGames`, {
        params: { query: search },
      });

      return response.data;
    },
    enabled: enabled && !!userId,
  });

export const getGameBasicInfo = (
  api: AxiosInstance,
  enabled: boolean,
  id: string,
  gameType: GameType,
  userId?: string,
) =>
  queryOptions({
    queryKey: UserQueryKeys.getGameInfo(userId ?? "", id, gameType),
    queryFn: async () => {
      const response = await api.get<GetGameBasicInfoType>(
        `/user/getGameBasicInfo`,
        {
          params: { id, gameType } as GameBasicInfoQuerySchemaType,
        },
      );

      return response.data;
    },
    enabled: enabled && !!userId,
  });

type MultiSessionClient<T> = {
  multiSession: {
    listDeviceSessions: () => Promise<{ data: T | null; error: unknown }>;
  };
};

export const getCurrentSessionsQueryOptions = <T>(
  authClient: MultiSessionClient<T>,
  userId?: string,
) =>
  queryOptions({
    queryKey: UserQueryKeys.getCurrentSessions(userId ?? ""),
    queryFn: async () => {
      const response = await authClient.multiSession.listDeviceSessions();

      return response.data;
    },
    enabled: !!userId,
    staleTime: 0,
    gcTime: 0,
  });
