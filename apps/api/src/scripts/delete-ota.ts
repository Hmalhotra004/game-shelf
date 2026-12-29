import { db } from "@/db";
import { otaUpdate } from "@/db/schema";
import { S3_BUCKET_NAME } from "@/lib/constants";
import { logger } from "@/lib/logger";
import { s3Client } from "@/s3/config";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";

// --- CLI args -----------------------------------------------------------
// Usage:
//   npx tsx delete-ota.ts --id <otaUpdateId>
//   npx tsx delete-ota.ts --id <otaUpdateId> --dry-run
//   npx tsx delete-ota.ts --id <otaUpdateId> --force   -> allow deleting an active release
const args = process.argv.slice(2);

function getFlag(name: string): string | undefined {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 ? args[idx + 1] : undefined;
}

const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const otaId = getFlag("id");

if (!otaId) {
  logger.error(
    "Usage: npx tsx delete-ota.ts --id <otaUpdateId> [--dry-run] [--force]",
  );
  process.exit(1);
}

async function deleteS3Keys(keys: string[]) {
  if (keys.length === 0) return;

  // DeleteObjectsCommand caps at 1000 keys per request
  for (let i = 0; i < keys.length; i += 1000) {
    const batch = keys.slice(i, i + 1000);
    await s3Client.send(
      new DeleteObjectsCommand({
        Bucket: S3_BUCKET_NAME,
        Delete: { Objects: batch.map((Key) => ({ Key })) },
      }),
    );
  }
}

(async () => {
  const [release] = await db
    .select()
    .from(otaUpdate)
    .where(eq(otaUpdate.id, otaId));

  if (!release) {
    logger.warn(
      { otaId },
      "No OTA release found with this id — nothing to delete",
    );
    process.exit(0);
  }

  if (release.isActive && !force) {
    logger.error(
      {
        otaId,
        platform: release.platform,
        runtimeVersion: release.runtimeVersion,
      },
      "Refusing to delete an ACTIVE release — clients are still being served this bundle. " +
        "Revert to an older release first, or pass --force to delete anyway.",
    );
    process.exit(1);
  }

  const assetKeys = (release.assets as { s3Key: string }[]).map((a) => a.s3Key);
  const s3Keys = [release.launchAssetKey, ...assetKeys];

  logger.info(
    {
      otaId,
      platform: release.platform,
      runtimeVersion: release.runtimeVersion,
      isActive: release.isActive,
      s3KeyCount: s3Keys.length,
      dryRun,
    },
    "Deleting OTA release",
  );

  if (dryRun) {
    logger.info({ s3Keys }, "DRY RUN — no changes written");
    process.exit(0);
  }

  await deleteS3Keys(s3Keys);

  await db.delete(otaUpdate).where(eq(otaUpdate.id, otaId));

  logger.info({ otaId }, "DELETED");
  process.exit(0);
})().catch((err) => {
  logger.error({ err }, "DELETE_ERROR");
  process.exit(1);
});
