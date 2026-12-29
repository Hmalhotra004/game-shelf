import { infiniteQueryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

import {
  CasualSessionGetManyFilters,
  CasualSessionGetManyResponse,
} from "@repo/schemas/types/casualSession";

export const CasualSessionQueryKeys = {
  all: (userId: string) => ["CasualSession", userId] as const,

  getManyAll: (userId: string) =>
    [...CasualSessionQueryKeys.all(userId), "getMany"] as const,

  getMany: (userId: string, filters: CasualSessionGetManyFilters) =>
    [...CasualSessionQueryKeys.all(userId), "getMany", filters] as const,
};

const DEFAULT_LIMIT = 20;
export const collectionGetManyCasualSessionsQueryOptions = (
  api: AxiosInstance,
  filters: CasualSessionGetManyFilters,
  userId?: string,
) =>
  infiniteQueryOptions({
    queryKey: CasualSessionQueryKeys.getMany(userId ?? "", filters),

    queryFn: async ({ pageParam, signal }) => {
      const { limit = DEFAULT_LIMIT, ...rest } = filters;

      const response = await api.query<CasualSessionGetManyResponse>(
        `/casualSession`,
        { ...rest, page: pageParam, limit },
        { signal },
      );

      return response.data;
    },
    enabled: !!userId,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  });
