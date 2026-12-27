import { and, eq, isNull } from "drizzle-orm";
import db from "#/db";
import { account, caretaker, property, tenant, user } from "#/db/schema";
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

// Changes a tenant's or caretaker's details. When they were added with a wrong
// email, signing in with Google gave them a second account without a role, so
// correcting the email moves them to that account
export async function updatePersonUser(
	tx: Transaction,
	current: { userId: string; email: string },
	details: { name: string; email: string; phoneNumber: string },
	role: "tenant" | "caretaker",
) {
	const { userId } = current;
	const values = { ...details, updatedAt: new Date() };

	if (details.email !== current.email.toLowerCase()) {
		// The email is their login, so it belongs to them once they've signed in
		if (await hasSignedIn(userId)) {
			throw new Error(
				"This person has already signed in, so their email can't be changed",
			);
		}

		const [login] = await tx
			.update(user)
			.set({ ...values, role })
			.where(and(eq(user.email, details.email), isNull(user.role)))
			.returning({ id: user.id });

		if (login) {
			const moved = { userId: login.id };
			await tx.update(tenant).set(moved).where(eq(tenant.userId, userId));
			await tx.update(caretaker).set(moved).where(eq(caretaker.userId, userId));
			await tx
				.update(property)
				.set({ caretakerId: login.id })
				.where(eq(property.caretakerId, userId));

			// Last, because deleting a user also deletes what still points to it
			await tx.delete(user).where(eq(user.id, userId));
			return;
		}

		const [taken] = await tx
			.select({ id: user.id })
			.from(user)
			.where(eq(user.email, details.email));

		if (taken) {
			throw new Error("A user with this email already exists");
		}
	}

	await tx.update(user).set(values).where(eq(user.id, userId));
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
