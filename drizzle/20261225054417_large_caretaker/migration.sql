CREATE TABLE "maintenance" (
	"id" text PRIMARY KEY,
	"type" varchar(270) NOT NULL,
	"fee" numeric(10,2) NOT NULL,
	"date" date NOT NULL,
	"status" varchar(20) NOT NULL,
	"description" text NOT NULL,
	"unit_id" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "maintenance_unitId_idx" ON "maintenance" ("unit_id");--> statement-breakpoint
ALTER TABLE "maintenance" ADD CONSTRAINT "maintenance_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE CASCADE;