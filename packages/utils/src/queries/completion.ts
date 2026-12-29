import { infiniteQueryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

import {
  CompletionGetManyFilters,
  CompletionGetManyResponse,
} from "@repo/schemas/types/completion";

export const CompletionQueryKeys = {
  all: (userId: string) => ["Completion", userId] as const,

  getManyAll: (userId: string) =>
    [...CompletionQueryKeys.all(userId), "getMany"] as const,

  getMany: (userId: string, filters: CompletionGetManyFilters = {}) =>
    [...CompletionQueryKeys.all(userId), "getMany", filters] as const,
};

const DEFAULT_LIMIT = 20;
export const completionGetManyQueryOptions = (
  api: AxiosInstance,
  filters: CompletionGetManyFilters = {},
  userId?: string,
) =>
  infiniteQueryOptions({
    queryKey: CompletionQueryKeys.getMany(userId ?? "", filters),

    queryFn: async ({ pageParam, signal }) => {
      const { limit = DEFAULT_LIMIT, ...rest } = filters;

      const response = await api.query<CompletionGetManyResponse>(
        `/completion`,
        { ...rest, page: pageParam, limit },
        { signal },
      );

      return response.data;
    },

    enabled: !!userId,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  });
