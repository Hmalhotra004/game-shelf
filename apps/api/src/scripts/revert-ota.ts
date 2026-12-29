import { db } from "@/db";
import { otaUpdate } from "@/db/schema";
import { logger } from "@/lib/logger";
import { MobilePlatformType } from "@/types";
import { ExpoMobileConfigType } from "@/types/ota";
import { execSync } from "child_process";
import { and, desc, eq } from "drizzle-orm";

const APP_ROOT_DIR = process.env.OTA_APP_DIR ?? process.cwd();

// resolve config ONCE, up front — same as publish script, used as the
// default runtimeVersion scope for the revert unless overridden via CLI
const expoConfigOutput = execSync("npx expo config --json", {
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

// --- CLI args -----------------------------------------------------------
// Usage:
//   npx tsx revert-ota.ts                       -> revert both platforms, current runtimeVersion
//   npx tsx revert-ota.ts --platform ANDROID     -> revert a single platform
//   npx tsx revert-ota.ts --runtime-version 1.2.3
//   npx tsx revert-ota.ts --dry-run              -> show what would happen, no writes
const args = process.argv.slice(2);

function getFlag(name: string): string | undefined {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 ? args[idx + 1] : undefined;
}

const dryRun = args.includes("--dry-run");
const platformArg = getFlag("platform")?.toUpperCase() as
  MobilePlatformType | undefined;
const runtimeVersionArg = getFlag("runtime-version") ?? RUNTIME_VERSION;

const platformsToRevert: MobilePlatformType[] = platformArg
  ? [platformArg]
  : (["ANDROID", "IOS"] as MobilePlatformType[]);

/**
 * NOTE: this assumes otaUpdate has a `createdAt` timestamp column (or some
 * other monotonically increasing column) that reflects publish order, in
 * addition to the columns already visible in the publish script
 * (runtimeVersion, platform, isActive, launchAssetKey, launchAssetHash,
 * assets, expoConfig). If your ordering column is named differently (e.g.
 * `id` on a serial/uuid-v7 PK), swap `otaUpdate.createdAt` below for that
 * column.
 */
async function revertPlatform(
  platform: MobilePlatformType,
  runtimeVersion: string,
) {
  // Pull ALL releases for this platform + runtimeVersion, most recent first.
  // We can't just take the top 2 by createdAt, because after a previous
  // revert the active release is no longer necessarily the newest row —
  // e.g. release3 -> revert -> release2 active, release3 inactive. A
  // second revert needs to find release2 (wherever it sits) and step back
  // to release1, not assume "newest row = active row".
  const all = await db
    .select()
    .from(otaUpdate)
    .where(
      and(
        eq(otaUpdate.platform, platform),
        eq(otaUpdate.runtimeVersion, runtimeVersion),
      ),
    )
    .orderBy(desc(otaUpdate.createdAt));

  if (all.length === 0) {
    logger.warn(
      { platform, runtimeVersion },
      "No releases found for this platform/runtimeVersion — nothing to revert",
    );
    return;
  }

  const currentIndex = all.findIndex((r) => r.isActive);

  if (currentIndex === -1) {
    logger.warn(
      { platform, runtimeVersion },
      "No active release found for this platform/runtimeVersion — nothing to revert",
    );
    return;
  }

  const current = all[currentIndex];
  const previous = all[currentIndex + 1]; // next-oldest row by createdAt

  if (!previous) {
    logger.warn(
      { platform, runtimeVersion, current: current.id },
      "No older release to revert to — this is already the oldest release for this runtimeVersion. " +
        "You may need to pass --runtime-version to target an older runtime.",
    );
    return;
  }

  logger.info(
    {
      platform,
      runtimeVersion,
      deactivating: current.id,
      reactivating: previous.id,
      dryRun,
    },
    "Reverting OTA release",
  );

  if (dryRun) {
    logger.info({ platform }, "DRY RUN — no changes written");
    return;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(otaUpdate)
      .set({ isActive: false })
      .where(eq(otaUpdate.id, current.id));

    await tx
      .update(otaUpdate)
      .set({ isActive: true })
      .where(eq(otaUpdate.id, previous.id));
  });

  logger.info(
    { platform, runtimeVersion, activeRelease: previous.id },
    "REVERTED",
  );
}

(async () => {
  for (const platform of platformsToRevert) {
    await revertPlatform(platform, runtimeVersionArg);
  }

  logger.info("Done");
  process.exit(0);
})().catch((err) => {
  logger.error({ err }, "REVERT_ERROR");
  process.exit(1);
});
