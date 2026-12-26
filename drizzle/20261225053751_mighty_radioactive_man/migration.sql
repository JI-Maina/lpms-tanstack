ALTER TYPE "unit_type" ADD VALUE 'four_bedroom' BEFORE 'shop';--> statement-breakpoint
ALTER TYPE "unit_type" ADD VALUE 'five_bedroom' BEFORE 'shop';--> statement-breakpoint
ALTER TYPE "unit_type" ADD VALUE 'six_bedroom' BEFORE 'shop';--> statement-breakpoint
CREATE TABLE "meter_reading" (
	"id" text PRIMARY KEY,
	"reading_date" date NOT NULL,
	"reading" numeric(10,3) NOT NULL,
	"unit_id" text NOT NULL,
	CONSTRAINT "meter_reading_unit_date_unique" UNIQUE("unit_id","reading_date")
);
--> statement-breakpoint
CREATE INDEX "meter_reading_unitId_idx" ON "meter_reading" ("unit_id");--> statement-breakpoint
ALTER TABLE "meter_reading" ADD CONSTRAINT "meter_reading_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE CASCADE;