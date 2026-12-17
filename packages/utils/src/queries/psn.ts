import { SearchByUsernamePSNType } from "@repo/schemas/types/psn";
import { AccountProfileType } from "@repo/schemas/types/user";
import { queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

export const PSNQueryKeys = {
  all: (userId: string) => ["PSN", userId] as const,

  getProfile: (userId: string) =>
    [...PSNQueryKeys.all(userId), "getProfile"] as const,

  searchByUsername: (userId: string, query: string) => [
    ...PSNQueryKeys.all(userId),
    "searchByUsername",
    query,
  ],
};

export const getPSNProfileQueryOptions = (
  api: AxiosInstance,
  enabled: boolean,
  userId?: string,
) =>
  queryOptions({
    queryKey: PSNQueryKeys.getProfile(userId ?? ""),
    queryFn: async () => {
      const response = await api.get<AccountProfileType>(`/PSN/getProfile`);

      return response.data;
    },
    enabled: enabled && !!userId,
  });

export const searchPSNByUsernameQueryOptions = (
  api: AxiosInstance,
  enabled: boolean,
  query: string,
  userId?: string,
) =>
  queryOptions({
    queryKey: PSNQueryKeys.searchByUsername(userId ?? "", query),
    queryFn: async () => {
      const response = await api.get<SearchByUsernamePSNType[]>(
        `/PSN/searchByUsername`,
        { params: { query } },
      );

      return response.data;
    },
    enabled: enabled && !!userId,
  });
