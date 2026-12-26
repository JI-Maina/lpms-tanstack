CREATE TYPE "payment_method" AS ENUM('cash', 'mpesa', 'bank');--> statement-breakpoint
CREATE TYPE "payment_type" AS ENUM('rent_and_bills', 'deposit');--> statement-breakpoint
DROP INDEX "invoice_unitId_idx";--> statement-breakpoint
DROP INDEX "invoice_bill_billId_idx";--> statement-breakpoint
ALTER TABLE "invoice" ADD COLUMN "billing_month" date NOT NULL;--> statement-breakpoint
ALTER TABLE "payment" ALTER COLUMN "payment_for" SET DATA TYPE "payment_type" USING "payment_for"::"payment_type";--> statement-breakpoint
ALTER TABLE "payment" ALTER COLUMN "method" SET DATA TYPE "payment_method" USING "method"::"payment_method";--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_unit_tenant_month_unique" UNIQUE("unit_id","tenant_id","billing_month");--> statement-breakpoint
ALTER TABLE "invoice_bill" ADD CONSTRAINT "invoice_bill_billId_unique" UNIQUE("bill_id");--> statement-breakpoint
ALTER TABLE "bill" DROP CONSTRAINT "bill_unit_id_unit_id_fkey", ADD CONSTRAINT "bill_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "invoice" DROP CONSTRAINT "invoice_unit_id_unit_id_fkey", ADD CONSTRAINT "invoice_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "payment" DROP CONSTRAINT "payment_unit_id_unit_id_fkey", ADD CONSTRAINT "payment_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_billing_month_check" CHECK (extract(day from "billing_month") = 1);