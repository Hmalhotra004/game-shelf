import { GenericErrorMessage } from "@/constants";
import { db } from "@/db";
import { otaUpdate } from "@/db/schema";
import { assetUrl, OtaAsset, sendMultipart } from "@/lib/ota";
import { MobilePlatformType } from "@/types";
import { and, desc, eq } from "drizzle-orm";
import { Request, Response } from "express";

export const manifest = async (req: Request, res: Response) => {
  try {
    const protocolVersion = parseInt(
      String(req.headers["expo-protocol-version"] ?? "0"),
      10,
    );
    const platformReq = req.headers["expo-platform"];
    const runtimeVersion = req.headers["expo-runtime-version"];

    if (platformReq !== "ios" && platformReq !== "android") {
      return res.status(400).json({ error: "Unsupported platform" });
    }

    if (typeof runtimeVersion !== "string") {
      return res.status(400).json({ error: "No runtimeVersion provided" });
    }

    const platform: MobilePlatformType =
      platformReq === "ios" ? "IOS" : "ANDROID";

    const [update] = await db
      .select()
      .from(otaUpdate)
      .where(
        and(
          eq(otaUpdate.runtimeVersion, runtimeVersion),
          eq(otaUpdate.platform, platform),
          eq(otaUpdate.isActive, true),
        ),
      )
      .orderBy(desc(otaUpdate.createdAt))
      .limit(1);

    if (!update) {
      return res
        .status(404)
        .json({ error: "No update for this runtimeVersion" });
    }

    if (
      req.headers["expo-current-update-id"] === update.id &&
      protocolVersion === 1
    ) {
      return sendMultipart(
        res,
        { name: "directive", body: { type: "noUpdateAvailable" } },
        protocolVersion,
      );
    }

    const manifest = {
      id: update.id,
      createdAt: update.createdAt.toISOString(),
      runtimeVersion: update.runtimeVersion,
      launchAsset: {
        key: update.launchAssetHash,
        hash: update.launchAssetHash,
        contentType: "application/javascript",
        fileExtension: ".bundle",
        url: assetUrl(req, update.launchAssetKey),
      },
      assets: (update.assets as OtaAsset[]).map((a) => ({
        key: a.hash,
        hash: a.hash,
        contentType: a.contentType,
        fileExtension: a.fileExtension,
        url: assetUrl(req, a.s3Key),
      })),
      metadata: {},
      extra: { expoClient: update.expoConfig },
    };

    sendMultipart(res, { name: "manifest", body: manifest }, protocolVersion);
  } catch (err) {
    req.log.error({ err }, "MANIFEST_ERROR");
    return res.status(500).json({ message: GenericErrorMessage });
  }
};
