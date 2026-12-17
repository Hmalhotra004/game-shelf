import { AccountProfileType } from "@repo/schemas/types/user";
import { queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

export const SteamQueryKeys = {
  all: (userId: string) => ["Steam", userId] as const,

  getProfile: (userId: string) =>
    [...SteamQueryKeys.all(userId), "getProfile"] as const,
};

export const getSteamProfileQueryOptions = (
  api: AxiosInstance,
  enabled: boolean,
  userId?: string,
) =>
  queryOptions({
    queryKey: SteamQueryKeys.getProfile(userId ?? ""),
    queryFn: async () => {
      const response = await api.get<AccountProfileType>(`/steam/getProfile`);

      return response.data;
    },
    enabled: enabled && !!userId,
  });
