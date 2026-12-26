-- Tenants and caretakers added by a landlord can only sign in with Google once their email counts as verified
UPDATE "user" SET "email_verified" = true WHERE "email_verified" = false AND "id" IN (SELECT "user_id" FROM "tenant" UNION SELECT "user_id" FROM "caretaker");
