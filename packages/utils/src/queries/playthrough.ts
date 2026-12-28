import { GetByIdPlayQuerySchemaType } from "@repo/schemas/schemas/playthrough";
import { GameType } from "@repo/schemas/types/index";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

import {
  PlaythroughGetByIdResponseType,
  PlaythroughGetManyFilters,
  PlaythroughGetManyResponse,
} from "@repo/schemas/types/playthrough";

export const PlaythroughQueryKeys = {
  all: (userId: string) => ["Playthrough", userId] as const,

  getManyAll: (userId: string) =>
    [...PlaythroughQueryKeys.all(userId), "getMany"] as const,

  getMany: (userId: string, filters: PlaythroughGetManyFilters = {}) =>
    [...PlaythroughQueryKeys.all(userId), "getMany", filters] as const,

  getById: (id: string, gameType: GameType, userId: string) =>
    [...PlaythroughQueryKeys.all(userId), "getById", id, gameType] as const,
};

const DEFAULT_LIMIT = 20;
export const PlaythroughGetManyQueryOptions = (
  api: AxiosInstance,
  filters: PlaythroughGetManyFilters = {},
  userId?: string,
) =>
  infiniteQueryOptions({
    queryKey: PlaythroughQueryKeys.getMany(userId ?? "", filters),

    queryFn: async ({ pageParam, signal }) => {
      const { limit = DEFAULT_LIMIT, ...rest } = filters;

      const response = await api.query<PlaythroughGetManyResponse>(
        `/playthrough`,
        { ...rest, page: pageParam, limit },
        { signal },
      );

      return response.data;
    },
    enabled: !!userId,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  });

export const getByIdPlayQueryOptions = (
  api: AxiosInstance,
  enabled: boolean,
  id: string,
  gameType: GameType,
  userId?: string,
) =>
  queryOptions({
    queryKey: PlaythroughQueryKeys.getById(id, gameType, userId ?? ""),
    queryFn: async () => {
      const response = await api.get<PlaythroughGetByIdResponseType>(
        `/playthrough/${id}`,
        {
          params: { gameType } as GetByIdPlayQuerySchemaType,
        },
      );

      return response.data;
    },
    enabled: enabled && !!userId,
  });
