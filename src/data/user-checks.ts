import { eq } from "drizzle-orm";
import db from "#/db";
import { account, user } from "#/db/schema";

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
