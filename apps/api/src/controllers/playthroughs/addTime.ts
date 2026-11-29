import { GenericErrorMessage } from "@/constants";
import { db } from "@/db";
import { collection, dlc, playthrough, playthroughSession } from "@/db/schema";
import { CreatePlaythroughSessionSchemaType } from "@repo/schemas/schemas/playthrough";
import { and, eq, ne, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import lodash from "lodash";

// TODO: sync with completion
export const addTime = async (req: Request, res: Response) => {
  try {
    const { playDate: date, secondsPlayed } =
      req.body as CreatePlaythroughSessionSchemaType;

    if (secondsPlayed <= 0) {
      return res.status(400).json({ error: "Invalid playtime" });
    }

    const playDate = date ? new Date(date) : new Date();

    if (lodash.isNaN(playDate.getTime())) {
      return res.status(400).json({ error: "Invalid date" });
    }

    const userId = req.user!.id;
    const playthroughId = req.playthrough!.id;

    await db.transaction(async (tx) => {
      await tx.insert(playthroughSession).values({
        playDate,
        playthroughId,
        secondsPlayed,
        userId,
      });

      const [row] = await tx
        .update(playthrough)
        .set({
          finishedAt: playDate,
          totalSeconds: sql`${playthrough.totalSeconds} + ${secondsPlayed}`,
          status: "Active",
        })
        .where(
          and(
            eq(playthrough.id, playthroughId),
            eq(playthrough.userId, userId),
          ),
        )
        .returning({
          gameType: playthrough.gameType,
          collectionId: playthrough.collectionId,
          dlcId: playthrough.dlcId,
        });

      // playing again -> game/DLC goes back to Playing if it isn't already
      if (row?.gameType === "DLC" && row.dlcId) {
        await tx
          .update(dlc)
          .set({ status: "Playing" })
          .where(
            and(
              eq(dlc.id, row.dlcId),
              eq(dlc.userId, userId),
              ne(dlc.status, "Playing"),
            ),
          );
      } else if (row?.collectionId) {
        await tx
          .update(collection)
          .set({ status: "Playing" })
          .where(
            and(
              eq(collection.id, row.collectionId),
              eq(collection.userId, userId),
              ne(collection.status, "Playing"),
            ),
          );
      }
    });

    return res.sendStatus(204);
  } catch (err) {
    req.log.error({ err }, "PLAYTHROUGH_ADD_TIME_ERROR");
    return res.status(500).json({ error: GenericErrorMessage });
  }
};
