CREATE TABLE "unit" (
	"id" text PRIMARY KEY,
	"name" varchar(120) NOT NULL,
	"deposit" numeric(10,2) NOT NULL,
	"type" varchar(120) NOT NULL,
	"rent" numeric(10,2) NOT NULL,
	"size" numeric(10,0) NOT NULL,
	"image_url" text,
	"property_id" text NOT NULL,
	"tenant_id" text
);
--> statement-breakpoint
CREATE INDEX "unit_propertyId_idx" ON "unit" ("property_id");--> statement-breakpoint
CREATE INDEX "unit_tenantId_idx" ON "unit" ("tenant_id");--> statement-breakpoint
ALTER TABLE "unit" ADD CONSTRAINT "unit_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "unit" ADD CONSTRAINT "unit_tenant_id_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE SET NULL;