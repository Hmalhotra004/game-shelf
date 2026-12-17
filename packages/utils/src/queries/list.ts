import { ListType } from "@repo/schemas/types/list";
import { queryOptions } from "@tanstack/react-query";
import { AxiosInstance } from "axios";

export const ListQueryKeys = {
  all: (userId: string) => ["Lists", userId] as const,

  getMany: (userId: string) => [...ListQueryKeys.all(userId)] as const,
};

export const listGetManyQueryOptions = (api: AxiosInstance, userId?: string) =>
  queryOptions({
    queryKey: ListQueryKeys.getMany(userId ?? ""),
    queryFn: async () => {
      const response = await api.get<Array<ListType>>(`/list`);

      return response.data;
    },
    enabled: !!userId,
  });
