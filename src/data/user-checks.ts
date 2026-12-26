import { and, eq, isNull } from "drizzle-orm";
import db from "#/db";
import { account, user } from "#/db/schema";
import type { Transaction } from "#/db/transaction";

// Server only: call these from inside server function handlers

export async function hasSignedIn(userId: string) {
	const [found] = await db
		.select({ id: account.id })
		.from(account)
		.where(eq(account.userId, userId))
		.limit(1);

	return Boolean(found);
}

export async function assertEmailAvailable(email: string) {
	const [found] = await db
		.select({ id: user.id })
		.from(user)
		.where(eq(user.email, email));

	if (found) {
		throw new Error("A user with this email already exists");
	}
}

export async function assertEmailCanChange(
	current: { userId: string; email: string },
	newEmail: string,
) {
	if (newEmail === current.email.toLowerCase()) return;

	// The email is their login, so it belongs to them once they've signed in
	if (await hasSignedIn(current.userId)) {
		throw new Error(
			"This person has already signed in, so their email can't be changed",
		);
	}

	await assertEmailAvailable(newEmail);
}

// The user for a new tenant or caretaker. Someone who already signed in with
// Google, but never got a role, keeps their account and is given this one
export async function createPersonUser(
	tx: Transaction,
	person: {
		name: string;
		email: string;
		phoneNumber: string;
		role: "tenant" | "caretaker";
	},
) {
	const now = new Date();

	const [existing] = await tx
		.update(user)
		.set({ ...person, updatedAt: now })
		.where(and(eq(user.email, person.email), isNull(user.role)))
		.returning({ id: user.id });

	if (existing) return existing.id;

	const [created] = await tx
		.insert(user)
		.values({
			id: crypto.randomUUID(),
			...person,
			// Without this, Better Auth won't let them sign in with Google
			emailVerified: true,
			createdAt: now,
			updatedAt: now,
		})
		.onConflictDoNothing({ target: user.email })
		.returning({ id: user.id });

	if (!created) {
		throw new Error("A user with this email already exists");
	}

	return created.id;
}
