ALTER TABLE "bill" ADD COLUMN "tenant_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "meter_reading" ADD COLUMN "tenant_id" text;--> statement-breakpoint
ALTER TABLE "meter_reading" ADD COLUMN "water_rate" numeric(10,2);--> statement-breakpoint
ALTER TABLE "bill" ADD CONSTRAINT "bill_meterReadingId_unique" UNIQUE("meter_reading_id");--> statement-breakpoint
CREATE INDEX "bill_tenantId_idx" ON "bill" ("tenant_id");--> statement-breakpoint
ALTER TABLE "bill" ADD CONSTRAINT "bill_tenant_id_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "meter_reading" ADD CONSTRAINT "meter_reading_tenant_id_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bill" DROP CONSTRAINT "bill_meter_reading_id_meter_reading_id_fkey", ADD CONSTRAINT "bill_meter_reading_id_meter_reading_id_fkey" FOREIGN KEY ("meter_reading_id") REFERENCES "meter_reading"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invoice_bill" DROP CONSTRAINT "invoice_bill_bill_id_bill_id_fkey", ADD CONSTRAINT "invoice_bill_bill_id_bill_id_fkey" FOREIGN KEY ("bill_id") REFERENCES "bill"("id");