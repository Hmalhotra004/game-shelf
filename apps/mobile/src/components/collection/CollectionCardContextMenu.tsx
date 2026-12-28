import { Text } from "@/components/ui/text";
import { useConfirmSheet } from "@/hooks/useConfirmSheet";
import { useUserId } from "@/hooks/useUserId";
import { api } from "@/lib/api";
import { handleError, showToast } from "@/lib/utils";
import { CollectionGetMany } from "@repo/schemas/types/collection";
import { PlatformTrophyMap } from "@repo/utils/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ReactNode } from "react";

import {
  archiveCollectionMutationOptions,
  deleteCollectionMutationOptions,
} from "@repo/utils/mutations/collection";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

interface Props {
  children: ReactNode;
  game: CollectionGetMany;
}

const CollectionCardContextMenu = ({ children, game }: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useUserId();

  async function onLongPress() {
    await Haptics.selectionAsync();
  }

  const deleteGame = useMutation(
    deleteCollectionMutationOptions(
      api,
      queryClient,
      userId!,
      (err) => handleError(err),
      () => {
        showToast("success", "Collection Deleted");
      },
    ),
  );

  const archiveGame = useMutation(
    archiveCollectionMutationOptions(
      api,
      queryClient,
      userId!,
      (err) => handleError(err),
      () => {
        showToast("success", "Collection Archived");
      },
    ),
  );

  const [ArchiveSheet, confirmArchive] = useConfirmSheet(
    "Archive game?",
    `"${game.name}" will be moved to your archive. You can restore it later.`,
    "Archive",
    "default",
  );

  const [DeleteSheet, confirmDelete] = useConfirmSheet(
    "Delete game?",
    `"${game.name}" will be permanently removed from your collection. This can't be undone.`,
    "Delete",
    "destructive",
  );

  async function onArchive() {
    const ok = await confirmArchive();
    if (!ok) return;

    archiveGame.mutate(game.id);
  }

  async function onDelete() {
    const ok = await confirmDelete();
    if (!ok) return;

    deleteGame.mutate(game.id);
  }

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger
          onLongPress={onLongPress}
          asChild
        >
          {children}
        </ContextMenuTrigger>

        <ContextMenuContent>
          <ContextMenuLabel>
            <Text className="text-sm text-muted-foreground">{game.name}</Text>
          </ContextMenuLabel>

          <ContextMenuSeparator />

          <ContextMenuGroup>
            <ContextMenuItem
              onPress={() =>
                router.push({
                  pathname: "/(main)/(collection)/[collectionId]/trophies",
                  params: {
                    collectionId: game.id,
                    platform: game.platform,
                    provider: game.provider,
                  },
                })
              }
            >
              <Text>View {PlatformTrophyMap[game.platform]}</Text>
            </ContextMenuItem>

            <ContextMenuItem
              onPress={() =>
                router.push({
                  pathname:
                    "/(main)/(collection)/[collectionId]/casual-sessions",
                  params: { collectionId: game.id },
                })
              }
            >
              <Text>Casual Sessions</Text>
            </ContextMenuItem>

            <ContextMenuSeparator />

            <ContextMenuItem
              onPress={() =>
                router.push({
                  pathname: "/(main)/(collection)/[collectionId]/edit",
                  params: { collectionId: game.id },
                })
              }
            >
              <Text>Edit Collection</Text>
            </ContextMenuItem>

            {/* <ContextMenuItem
              onPress={() =>
                router.push({
                  pathname: "/(collection)/[collectionId]/manage-dlcs",
                  params: { collectionId: game.id },
                })
              }
            >
              <Text>Manage DLCs</Text>
            </ContextMenuItem> */}

            {/* <ContextMenuItem
              disabled
              onPress={() =>
                router.push({
                  pathname: "/(collection)/[collectionId]/manage-micro",
                  params: { collectionId: game.id },
                })
              }
            >
              <Text>Manage Microtransactions</Text>
            </ContextMenuItem> */}

            {/* <ContextMenuItem
              disabled
              onPress={() =>
                router.push({
                  pathname: "/(collection)/[collectionId]/edit-images",
                  params: { collectionId: game.id },
                })
              }
            >
              <Text>Change Images</Text>
            </ContextMenuItem> */}
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuGroup>
            <ContextMenuItem onPress={onArchive}>
              <Text>Archive</Text>
            </ContextMenuItem>

            <ContextMenuItem onPress={onDelete}>
              <Text className="text-destructive">Delete</Text>
            </ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>

      <ArchiveSheet />
      <DeleteSheet />
    </>
  );
};

export default CollectionCardContextMenu;
