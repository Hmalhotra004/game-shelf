import { boolean, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { mobilePlatform } from "./enums";

export const otaUpdate = pgTable("ota_update", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  runtimeVersion: text("runtime_version").notNull(),
  platform: mobilePlatform("platform").notNull(),
  isActive: boolean("is_active").default(true).notNull(),

  launchAssetKey: text("launch_asset_key").notNull(),
  launchAssetHash: text("launch_asset_hash").notNull(),

  assets: jsonb("assets").notNull(),
  expoConfig: jsonb("expo_config").notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
