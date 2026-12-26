CREATE TYPE "bill_type" AS ENUM('water', 'garbage', 'parking');--> statement-breakpoint
CREATE TABLE "bill" (
	"id" text PRIMARY KEY,
	"bill_date" date NOT NULL,
	"type" "bill_type" NOT NULL,
	"amount" numeric(10,2) NOT NULL,
	"unit_id" text NOT NULL,
	"meter_reading_id" text
);
--> statement-breakpoint
CREATE TABLE "income_statement" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"statement_month" integer NOT NULL,
	"statement_year" integer NOT NULL,
	"total_income" numeric(10,2) NOT NULL,
	"total_expenses" numeric(10,2) NOT NULL,
	"net_income" numeric(10,2) NOT NULL,
	"period" varchar(7) DEFAULT 'monthly' NOT NULL,
	CONSTRAINT "income_statement_property_period_unique" UNIQUE("property_id","statement_year","statement_month"),
	CONSTRAINT "income_statement_month_check" CHECK ("statement_month" between 1 and 12)
);
--> statement-breakpoint
CREATE TABLE "invoice" (
	"id" text PRIMARY KEY,
	"invoice_date" date NOT NULL,
	"total_amount" numeric(10,2) NOT NULL,
	"rent_amount" numeric(10,2) NOT NULL,
	"unit_id" text NOT NULL,
	"tenant_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invoice_bill" (
	"invoice_id" text,
	"bill_id" text,
	CONSTRAINT "invoice_bill_pkey" PRIMARY KEY("invoice_id","bill_id")
);
--> statement-breakpoint
CREATE TABLE "payment" (
	"id" text PRIMARY KEY,
	"payment_for" varchar(50) NOT NULL,
	"payment_date" date NOT NULL,
	"amount" numeric(10,2) NOT NULL,
	"method" varchar(200) NOT NULL,
	"receipt_no" varchar(15),
	"unit_id" text NOT NULL,
	"tenant_id" text
);
--> statement-breakpoint
CREATE INDEX "bill_unitId_idx" ON "bill" ("unit_id");--> statement-breakpoint
CREATE INDEX "invoice_unitId_idx" ON "invoice" ("unit_id");--> statement-breakpoint
CREATE INDEX "invoice_tenantId_idx" ON "invoice" ("tenant_id");--> statement-breakpoint
CREATE INDEX "invoice_bill_billId_idx" ON "invoice_bill" ("bill_id");--> statement-breakpoint
CREATE INDEX "payment_unitId_idx" ON "payment" ("unit_id");--> statement-breakpoint
CREATE INDEX "payment_tenantId_idx" ON "payment" ("tenant_id");--> statement-breakpoint
ALTER TABLE "bill" ADD CONSTRAINT "bill_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bill" ADD CONSTRAINT "bill_meter_reading_id_meter_reading_id_fkey" FOREIGN KEY ("meter_reading_id") REFERENCES "meter_reading"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "income_statement" ADD CONSTRAINT "income_statement_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_tenant_id_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invoice_bill" ADD CONSTRAINT "invoice_bill_invoice_id_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoice"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invoice_bill" ADD CONSTRAINT "invoice_bill_bill_id_bill_id_fkey" FOREIGN KEY ("bill_id") REFERENCES "bill"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_unit_id_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_tenant_id_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE CASCADE;