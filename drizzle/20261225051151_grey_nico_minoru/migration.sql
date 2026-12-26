CREATE TYPE "userRole" AS ENUM('caretaker', 'tenant', 'agent', 'admin');--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "phone_number" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" "userRole";