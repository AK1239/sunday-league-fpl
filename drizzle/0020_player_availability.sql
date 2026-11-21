ALTER TABLE "players" ADD COLUMN IF NOT EXISTS "availability_chance" smallint;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN IF NOT EXISTS "availability_reason" text;--> statement-breakpoint
ALTER TABLE "players" DROP CONSTRAINT IF EXISTS "players_availability_chance_check";--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_availability_chance_check" CHECK ("availability_chance" IS NULL OR "availability_chance" IN (0, 25, 50, 75));
