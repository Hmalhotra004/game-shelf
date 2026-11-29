import { GenericErrorMessage } from "@/constants";
import { db } from "@/db";
import { collection, dlc, playthrough } from "@/db/schema";
import { UpdatePlaythroughSchemaType } from "@repo/schemas/schemas/playthrough";
import { and, eq } from "drizzle-orm";
import type { Request, Response } from "express";

// Playthrough status -> status of the game/DLC it belongs to.
// Archived and Completed intentionally leave the game status untouched
// (a completed game needs a specific status like Platinum / Story Completed).
const PLAYTHROUGH_TO_ITEM_STATUS: Partial<
  Record<string, "Playing" | "On Hold">
> = {
  Active: "Playing",
  "On Hold": "On Hold",
};

export const updatePlaythrough = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const playthroughId = req.playthrough!.id;
    const { status, notes } = req.cleanBody as UpdatePlaythroughSchemaType;

    const updated = await db.transaction(async (tx) => {
      const [row] = await tx
        .update(playthrough)
        .set({ status, notes })
        .where(
          and(
            eq(playthrough.id, playthroughId),
            eq(playthrough.userId, userId),
          ),
        )
        .returning({
          id: playthrough.id,
          gameType: playthrough.gameType,
          collectionId: playthrough.collectionId,
          dlcId: playthrough.dlcId,
        });

      if (!row) return null;

      const itemStatus = status
        ? PLAYTHROUGH_TO_ITEM_STATUS[status]
        : undefined;

      if (itemStatus) {
        if (row.gameType === "DLC" && row.dlcId) {
          await tx
            .update(dlc)
            .set({ status: itemStatus })
            .where(and(eq(dlc.id, row.dlcId), eq(dlc.userId, userId)));
        } else if (row.collectionId) {
          await tx
            .update(collection)
            .set({ status: itemStatus })
            .where(
              and(
                eq(collection.id, row.collectionId),
                eq(collection.userId, userId),
              ),
            );
        }
      }

      return row;
    });

    if (!updated) {
      return res.status(404).json({ error: "Playthrough not found" });
    }

    return res.sendStatus(204);
  } catch (err) {
    req.log.error({ err }, "UPDATE_PLAYTHROUGH_STATUS_ERROR");
    return res.status(500).json({ error: GenericErrorMessage });
  }
};
