import { createServerFn } from "@tanstack/react-start";
import { eq, sql } from "drizzle-orm";
import db from "#/db";
import { user } from "#/db/schema";
import { profileSchema } from "#/lib/schemas/profile";
import { authFnMiddleware } from "#/middlewares/auth";

// Google doesn't give us a phone number or a role. A role is only set once, and
// "owner" is the only one people can choose for themselves
export const completeProfile = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(profileSchema)
	.handler(async ({ data, context }) => {
		const { id, role } = context.session.user;

		if (!role && !data.isOwner) {
			throw new Error("Confirm that you own or manage properties");
		}

		await db
			.update(user)
			.set({
				phoneNumber: data.phoneNumber,
				// Keeps a role they were given while the form was open
				role: sql`coalesce(${user.role}, 'owner')`,
				updatedAt: new Date(),
			})
			.where(eq(user.id, id));

		return { id };
	});
