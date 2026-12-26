CREATE TYPE "property_type" AS ENUM('apartment', 'house', 'commercial', 'mixed');--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "lrl" varchar(250) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "type" "property_type" DEFAULT 'apartment'::"property_type" NOT NULL;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "floors" integer;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "units" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "caretaker_id" text;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "image_url" text;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "water_rate_per_unit" numeric(10,2);--> statement-breakpoint
ALTER TABLE "property" ADD CONSTRAINT "property_caretaker_id_user_id_fkey" FOREIGN KEY ("caretaker_id") REFERENCES "user"("id") ON DELETE SET NULL;