CREATE TYPE "public"."mobile_platform" AS ENUM('ANDROID', 'IOS');--> statement-breakpoint
CREATE TABLE "ota_update" (
	"id" text PRIMARY KEY NOT NULL,
	"runtime_version" text NOT NULL,
	"platform" "mobile_platform" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"launch_asset_key" text NOT NULL,
	"launch_asset_hash" text NOT NULL,
	"assets" jsonb NOT NULL,
	"expo_config" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
