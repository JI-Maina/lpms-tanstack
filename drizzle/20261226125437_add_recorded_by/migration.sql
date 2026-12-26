ALTER TABLE "bill" ADD COLUMN "recorded_by_id" text;--> statement-breakpoint
ALTER TABLE "invoice" ADD COLUMN "recorded_by_id" text;--> statement-breakpoint
ALTER TABLE "payment" ADD COLUMN "recorded_by_id" text;--> statement-breakpoint
ALTER TABLE "bill" ADD CONSTRAINT "bill_recorded_by_id_user_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_recorded_by_id_user_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_recorded_by_id_user_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "user"("id") ON DELETE SET NULL;