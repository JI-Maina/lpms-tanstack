CREATE TYPE "payment_account_type" AS ENUM('paybill', 'till', 'bank', 'phone');--> statement-breakpoint
CREATE TABLE "payment_account" (
	"id" text PRIMARY KEY,
	"type" "payment_account_type" NOT NULL,
	"number" varchar(30) NOT NULL,
	"account_name" varchar(120) NOT NULL,
	"bank_name" varchar(120),
	"paybill_account" varchar(30),
	"property_id" text NOT NULL,
	"created_at" timestamp(6) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_account_details_unique" UNIQUE NULLS NOT DISTINCT("property_id","type","number","bank_name","paybill_account"),
	CONSTRAINT "payment_account_bank_name_check" CHECK (("type" = 'bank') = ("bank_name" is not null)),
	CONSTRAINT "payment_account_paybill_account_check" CHECK ("type" = 'paybill' or "paybill_account" is null)
);
--> statement-breakpoint
ALTER TABLE "payment_account" ADD CONSTRAINT "payment_account_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;