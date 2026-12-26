CREATE TYPE "maintenance_status" AS ENUM('pending', 'in_progress', 'done');--> statement-breakpoint
ALTER TABLE "maintenance" ADD COLUMN "property_id" text;--> statement-breakpoint
UPDATE "maintenance" SET "property_id" = "unit"."property_id" FROM "unit" WHERE "maintenance"."unit_id" = "unit"."id";--> statement-breakpoint
ALTER TABLE "maintenance" ALTER COLUMN "property_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "maintenance" ADD COLUMN "deleted_unit_name" varchar(120);--> statement-breakpoint
ALTER TABLE "maintenance" ALTER COLUMN "fee" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "maintenance" ALTER COLUMN "status" SET DATA TYPE "maintenance_status" USING (CASE
	WHEN lower("status") IN ('done', 'completed') THEN 'done'
	WHEN lower("status") IN ('ongoing', 'in progress', 'in_progress') THEN 'in_progress'
	ELSE 'pending'
END)::"maintenance_status";--> statement-breakpoint
ALTER TABLE "maintenance" ALTER COLUMN "status" SET DEFAULT 'pending'::"maintenance_status";--> statement-breakpoint
ALTER TABLE "maintenance" ALTER COLUMN "unit_id" DROP NOT NULL;--> statement-breakpoint
CREATE INDEX "maintenance_propertyId_idx" ON "maintenance" ("property_id");--> statement-breakpoint
ALTER TABLE "maintenance" ADD CONSTRAINT "maintenance_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "maintenance" DROP CONSTRAINT "maintenance_unit_id_unit_id_fkey", ADD CONSTRAINT "maintenance_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE SET NULL;