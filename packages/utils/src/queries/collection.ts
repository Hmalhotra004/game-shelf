import { TrophiesResponse } from "@repo/schemas/types/trophies";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

import {
  CollectionGetById,
  CollectionGetByIdForEdit,
  CollectionGetManyFilters,
  CollectionGetManyResponse,
} from "@repo/schemas/types/collection";

export const CollectionQueryKeys = {
  all: (userId: string) => ["Collection", userId] as const,

  getManyAll: (userId: string) =>
    [...CollectionQueryKeys.all(userId), "getMany"] as const,

  getMany: (userId: string, filters: CollectionGetManyFilters = {}) =>
    [...CollectionQueryKeys.all(userId), "getMany", filters] as const,

  getByIdAll: (userId: string, id: string) =>
    [...CollectionQueryKeys.all(userId), "getById", id] as const,
  getById: (userId: string, id: string, edit: boolean = false) =>
    [...CollectionQueryKeys.all(userId), "getById", id, edit] as const,

  getSteamAchievements: (userId: string, id: string) =>
    [...CollectionQueryKeys.all(userId), "getSteamAchievements", id] as const,

  getPSNTrophies: (userId: string, id: string) =>
    [...CollectionQueryKeys.all(userId), "getPSNTrophies", id] as const,
};

const DEFAULT_LIMIT = 20;
export const collectionGetManyQueryOptions = (
  api: AxiosInstance,
  filters: CollectionGetManyFilters = {},
  userId?: string,
) =>
  infiniteQueryOptions({
    queryKey: CollectionQueryKeys.getMany(userId ?? "", filters),

    queryFn: async ({ pageParam, signal }) => {
      const { limit = DEFAULT_LIMIT, ...rest } = filters;

      const response = await api.query<CollectionGetManyResponse>(
        `/collection`,
        { ...rest, page: pageParam, limit },
        { signal },
      );

      return response.data;
    },

    enabled: !!userId,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  });

export const collectionGetByIdQueryOptions = (
  api: AxiosInstance,
  id: string,
  userId?: string,
) =>
  queryOptions({
    queryKey: CollectionQueryKeys.getById(userId ?? "", id, false),
    queryFn: async () => {
      const response = await api.get<CollectionGetById>(`/collection/${id}`);

      return response.data;
    },

    enabled: !!userId,
  });

export const collectionGetByIdForEditQueryOptions = (
  api: AxiosInstance,
  id: string,
  userId?: string,
) =>
  queryOptions({
    queryKey: CollectionQueryKeys.getById(userId ?? "", id, true),
    queryFn: async () => {
      const response = await api.get<CollectionGetByIdForEdit>(
        `/collection/${id}/edit`,
      );

      return response.data;
    },
    enabled: !!userId,
  });

export const collectionGetSteamAchievementsQueryOptions = (
  api: AxiosInstance,
  id: string,
  enabled: boolean,
  userId?: string,
) =>
  queryOptions({
    queryKey: CollectionQueryKeys.getSteamAchievements(userId ?? "", id),
    queryFn: async () => {
      const response = await api.get<TrophiesResponse[]>(
        `/collection/${id}/steam/achievements`,
      );

      return response.data;
    },
    enabled: enabled && !!userId,
  });

export const collectionGetPSNTrophiesQueryOptions = (
  api: AxiosInstance,
  id: string,
  enabled: boolean,
  userId?: string,
) =>
  queryOptions({
    queryKey: CollectionQueryKeys.getPSNTrophies(userId ?? "", id),
    queryFn: async () => {
      const response = await api.get<TrophiesResponse[]>(
        `/collection/${id}/psn/trophies`,
      );

      return response.data;
    },
    enabled: enabled && !!userId,
  });
