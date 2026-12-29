import { db } from "@/db";
import { otaUpdate } from "@/db/schema";
import { logger } from "@/lib/logger";
import { OtaAsset } from "@/lib/ota";
import { BUCKET_NAME, s3Client } from "@/lib/s3/config";
import { MobilePlatformType } from "@/types";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { execSync } from "child_process";
import crypto from "crypto";
import { and, eq } from "drizzle-orm";
import fs from "fs/promises";
import mime from "mime";
import path from "path";

import {
  ExpoExportMetadata,
  ExpoMobileConfigType,
  OtaPlatform,
} from "@/types/ota";

const DIST_DIR = process.env.OTA_APP_DIR
  ? path.join(process.env.OTA_APP_DIR, "dist")
  : path.resolve(process.cwd(), "dist");

const APP_ROOT_DIR = process.env.OTA_APP_DIR ?? process.cwd();

// resolve config ONCE, up front
const expoConfigOutput = execSync("pnpm dlx expo config --json", {
  cwd: APP_ROOT_DIR,
  encoding: "utf-8",
});

const resolvedConfig = JSON.parse(expoConfigOutput) as ExpoMobileConfigType;

const RUNTIME_VERSION = resolvedConfig.version;

if (!RUNTIME_VERSION) {
  throw new Error(
    "Could not resolve runtimeVersion from `expo config --json` — check your runtimeVersion policy in app.config.ts",
  );
}

logger.info({ RUNTIME_VERSION }, "Resolved runtime version");

function hashFile(buf: Buffer) {
  return crypto.createHash("sha256").update(buf).digest("base64url");
}

async function uploadAsset(
  localPath: string,
  releaseId: string,
  isLaunchAsset: boolean,
  platform: MobilePlatformType,
  ext?: string,
): Promise<OtaAsset> {
  const buf = await fs.readFile(localPath);
  const hash = hashFile(buf);
  const s3Key = `ota-updates/${platform}/${RUNTIME_VERSION}/${releaseId}/${path.basename(localPath)}`;

  const fileExtension = isLaunchAsset ? ".bundle" : ext ? `.${ext}` : "";
  const contentType = isLaunchAsset
    ? "application/javascript"
    : (mime.getType(fileExtension) ?? "application/octet-stream");

  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key,
      Body: buf,
      ContentType: contentType,
    }),
  );

  return { key: hash, hash, s3Key, contentType, fileExtension };
}

async function publishPlatform(
  platform: MobilePlatformType,
  metadata: ExpoExportMetadata,
  releaseId: string,
) {
  const expoPlatformKey = platform.toLowerCase() as OtaPlatform;
  const platformMeta = metadata.fileMetadata[expoPlatformKey];

  if (!platformMeta) {
    throw new Error(`No fileMetadata for platform "${expoPlatformKey}"`);
  }

  const launch = await uploadAsset(
    path.join(DIST_DIR, platformMeta.bundle),
    releaseId,
    true,
    platform,
  );

  const assets: OtaAsset[] = [];
  for (const a of platformMeta.assets) {
    const normalizedPath = a.path.replace(/\\/g, path.sep);
    assets.push(
      await uploadAsset(
        path.join(DIST_DIR, normalizedPath),
        releaseId,
        false,
        platform,
        a.ext,
      ),
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .update(otaUpdate)
      .set({ isActive: false })
      .where(
        and(
          eq(otaUpdate.runtimeVersion, RUNTIME_VERSION),
          eq(otaUpdate.platform, platform),
          eq(otaUpdate.isActive, true),
        ),
      );

    await tx.insert(otaUpdate).values({
      id: releaseId,
      runtimeVersion: RUNTIME_VERSION,
      platform,
      launchAssetKey: launch.s3Key,
      launchAssetHash: launch.hash,
      assets,
      expoConfig: resolvedConfig,
    });
  });

  logger.info({ platform, RUNTIME_VERSION }, "PUBLISHED");
}

(async () => {
  const metadata = JSON.parse(
    await fs.readFile(path.join(DIST_DIR, "metadata.json"), "utf-8"),
  ) as ExpoExportMetadata;

  const androidId = crypto.randomUUID();
  const iosId = crypto.randomUUID();

  await publishPlatform("ANDROID", metadata, androidId);
  await publishPlatform("IOS", metadata, iosId);

  logger.info("Done");
  process.exit(0);
})().catch((err) => {
  logger.error({ err }, "PUBLISH_ERROR");
  process.exit(1);
});
