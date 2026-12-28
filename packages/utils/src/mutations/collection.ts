import { CollectionGetManyResponse } from "@repo/schemas/types/collection";
import { CollectionQueryKeys } from "@repo/utils/queries/collection";
import { CompletionQueryKeys } from "@repo/utils/queries/completion";
import { PlaythroughQueryKeys } from "@repo/utils/queries/playthrough";
import { StatsQueryKeys } from "@repo/utils/queries/stats";
import { UserQueryKeys } from "@repo/utils/queries/user";
import { AxiosInstance } from "axios";

import {
  CreateCollectionBundleSchemaType,
  CreateCollectionSchemaType,
  UpdateCollectionSchemaType,
} from "@repo/schemas/schemas/collection";

import {
  InfiniteData,
  mutationOptions,
  QueryClient,
  QueryKey,
} from "@tanstack/react-query";

// --------------------- Types------------------------------------
type CollectionInfinite = InfiniteData<CollectionGetManyResponse>;

type ArchiveContext = {
  previous: [QueryKey, CollectionInfinite | undefined][];
};

type DeleteContext = {
  previous: [QueryKey, CollectionInfinite | undefined][];
};

// --------------------Mutations--------------------------

export const addCollectionMutationOptions = (
  api: AxiosInstance,
  queryClient: QueryClient,
  userId: string,
  onError: (error: Error) => void,
  onSuccess?: () => void,
) =>
  mutationOptions({
    mutationFn: async (data: CreateCollectionSchemaType) => {
      await api.post("/collection", data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: StatsQueryKeys.all(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: CollectionQueryKeys.getManyAll(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: UserQueryKeys.getCollection(userId),
      });
      onSuccess?.();
    },
    onError: (err) => onError(err),
  });

export const addCollectionBundleMutationOptions = (
  api: AxiosInstance,
  queryClient: QueryClient,
  userId: string,
  onError: (err: Error) => void,
  onSuccess: () => void,
) =>
  mutationOptions({
    mutationFn: async (data: CreateCollectionBundleSchemaType) => {
      await api.post("/collection/bundle", data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: StatsQueryKeys.all(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: CollectionQueryKeys.getManyAll(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: UserQueryKeys.getCollection(userId),
      });
      onSuccess?.();
    },
    onError,
  });

export const updateCollectionMutationOptions = (
  api: AxiosInstance,
  queryClient: QueryClient,
  collectionId: string,
  userId: string,
  onError: (error: Error) => void,
  onSuccess?: () => void,
) =>
  mutationOptions({
    mutationFn: async (data: UpdateCollectionSchemaType) => {
      await api.patch(`/collection/${collectionId}/update`, data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: StatsQueryKeys.all(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: CollectionQueryKeys.getByIdAll(userId, collectionId),
      });
      await queryClient.invalidateQueries({
        queryKey: CollectionQueryKeys.getManyAll(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: UserQueryKeys.getCollection(userId),
      });
      await queryClient.invalidateQueries({
        queryKey: CompletionQueryKeys.getManyAll(userId),
      });
      onSuccess?.();
    },
    onError: (err) => onError(err),
  });

export const archiveCollectionMutationOptions = (
  api: AxiosInstance,
  queryClient: QueryClient,
  userId: string,
  onError: (error: Error) => void,
  onSuccess?: () => void,
) =>
  mutationOptions<void, Error, string, ArchiveContext>({
    mutationFn: async (id: string) => {
      await api.patch(`/collection/${id}/archive`);
    },

    onMutate: async (id) => {
      const key = CollectionQueryKeys.getManyAll(userId);

      await queryClient.cancelQueries({ queryKey: key });

      const previous = queryClient.getQueriesData<CollectionInfinite>({
        queryKey: key,
      });

      queryClient.setQueriesData<CollectionInfinite>(
        { queryKey: key },
        (old) => {
          if (!old) return old;

          return {
            ...old,
            pages: old.pages.map((page) => {
              const items = page.items.filter((item) => item.id !== id);
              const removed = page.items.length - items.length;

              return {
                ...page,
                items,
                total: Math.max(0, page.total - removed),
              };
            }),
          };
        },
      );

      return { previous };
    },

    onError: (err, _id, context) => {
      context?.previous.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      onError(err);
    },

    onSuccess: () => {
      onSuccess?.();
    },

    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: StatsQueryKeys.all(userId) }),
        queryClient.invalidateQueries({
          queryKey: CollectionQueryKeys.getManyAll(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: PlaythroughQueryKeys.getManyAll(userId),
        }),
        await queryClient.invalidateQueries({
          queryKey: UserQueryKeys.getCollection(userId),
        }),
        await queryClient.invalidateQueries({
          queryKey: CompletionQueryKeys.getManyAll(userId),
        }),
      ]);
    },
  });

export const deleteCollectionMutationOptions = (
  api: AxiosInstance,
  queryClient: QueryClient,
  userId: string,
  onError: (error: Error) => void,
  onSuccess?: () => void,
) =>
  mutationOptions<void, Error, string, DeleteContext>({
    mutationFn: async (id: string) => {
      await api.delete(`/collection/${id}`);
    },

    onMutate: async (id) => {
      const key = CollectionQueryKeys.getManyAll(userId);

      await queryClient.cancelQueries({ queryKey: key });

      const previous = queryClient.getQueriesData<CollectionInfinite>({
        queryKey: key,
      });

      queryClient.setQueriesData<CollectionInfinite>(
        { queryKey: key },
        (old) => {
          if (!old) return old;

          return {
            ...old,
            pages: old.pages.map((page) => {
              const items = page.items.filter((item) => item.id !== id);
              const removed = page.items.length - items.length;

              return {
                ...page,
                items,
                total: Math.max(0, page.total - removed),
              };
            }),
          };
        },
      );

      return { previous };
    },

    onError: (err, _id, context) => {
      context?.previous.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      onError(err);
    },

    onSuccess: () => {
      onSuccess?.();
    },

    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: StatsQueryKeys.all(userId) }),
        queryClient.invalidateQueries({
          queryKey: CollectionQueryKeys.getManyAll(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: PlaythroughQueryKeys.getManyAll(userId),
        }),
        await queryClient.invalidateQueries({
          queryKey: UserQueryKeys.getCollection(userId),
        }),
        await queryClient.invalidateQueries({
          queryKey: CompletionQueryKeys.getManyAll(userId),
        }),
      ]);
    },
  });
