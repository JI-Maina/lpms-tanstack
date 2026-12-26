import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq, isNotNull, isNull } from "drizzle-orm";
import { z } from "zod";
import type Database from "#/db";
import db from "#/db";
import { caretaker, property, user } from "#/db/schema";
import {
	assignCaretakerSchema,
	createCaretakerSchema,
	removeCaretakerSchema,
	updateCaretakerSchema,
} from "#/lib/schemas/caretaker";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import {
	assertEmailAvailable,
	assertEmailCanChange,
	hasSignedIn,
} from "./user-checks";

async function getOwnedCaretaker(caretakerId: string, creatorId: string) {
	const [found] = await db
		.select({ userId: user.id, email: user.email })
		.from(caretaker)
		.innerJoin(user, eq(caretaker.userId, user.id))
		.where(
			and(eq(caretaker.id, caretakerId), eq(caretaker.creatorId, creatorId)),
		);

	if (!found) {
		throw new Error("Caretaker not found");
	}

	return found;
}

// Only fills a property without a caretaker, so an outdated page can't replace one.
// Accepts the database or a transaction.
async function fillPropertyCaretaker(
	client: Pick<typeof Database, "update">,
	target: { propertyId: string; ownerId: string; userId: string },
) {
	const [updated] = await client
		.update(property)
		.set({ caretakerId: target.userId })
		.where(
			and(
				eq(property.id, target.propertyId),
				eq(property.ownerId, target.ownerId),
				isNull(property.caretakerId),
			),
		)
		.returning({ id: property.id });

	if (!updated) {
		throw new Error("Property not found, or it already has a caretaker");
	}
}

// Caretakers the signed-in user created, with the properties they look after.
// With a property, only the one looking after it
export const getCaretakers = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		const ownerId = context.session.user.id;

		const [caretakers, assignedProperties] = await Promise.all([
			db
				.select({
					id: caretaker.id,
					userId: user.id,
					name: user.name,
					email: user.email,
					phoneNumber: user.phoneNumber,
				})
				.from(caretaker)
				.innerJoin(user, eq(caretaker.userId, user.id))
				.where(eq(caretaker.creatorId, ownerId))
				.orderBy(asc(user.name)),
			db
				.select({
					id: property.id,
					name: property.name,
					caretakerId: property.caretakerId,
				})
				.from(property)
				.where(
					and(eq(property.ownerId, ownerId), isNotNull(property.caretakerId)),
				)
				.orderBy(asc(property.name)),
		]);

		// property.caretakerId points to the user, not to the caretaker record
		return caretakers
			.map(({ userId, ...details }) => ({
				...details,
				properties: assignedProperties
					.filter((item) => item.caretakerId === userId)
					.map(({ id, name }) => ({ id, name })),
			}))
			.filter(
				({ properties }) =>
					!data.propertyId ||
					properties.some(({ id }) => id === data.propertyId),
			);
	});

export const createCaretaker = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createCaretakerSchema)
	.handler(async ({ data, context }) => {
		const ownerId = context.session.user.id;
		await assertEmailAvailable(data.email);

		const now = new Date();
		const userId = crypto.randomUUID();
		const caretakerId = crypto.randomUUID();

		await db.transaction(async (tx) => {
			await tx.insert(user).values({
				id: userId,
				name: data.name,
				email: data.email,
				emailVerified: false,
				phoneNumber: data.phoneNumber,
				role: "caretaker",
				createdAt: now,
				updatedAt: now,
			});

			await tx.insert(caretaker).values({
				id: caretakerId,
				userId,
				creatorId: ownerId,
			});

			if (data.propertyId) {
				await fillPropertyCaretaker(tx, {
					propertyId: data.propertyId,
					ownerId,
					userId,
				});
			}
		});

		return { id: caretakerId };
	});

export const updateCaretaker = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updateCaretakerSchema)
	.handler(async ({ data, context }) => {
		const found = await getOwnedCaretaker(data.id, context.session.user.id);
		await assertEmailCanChange(found, data.email);

		await db
			.update(user)
			.set({
				name: data.name,
				email: data.email,
				phoneNumber: data.phoneNumber,
				updatedAt: new Date(),
			})
			.where(eq(user.id, found.userId));

		return { id: data.id };
	});

export const assignCaretakerToProperty = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(assignCaretakerSchema)
	.handler(async ({ data, context }) => {
		const ownerId = context.session.user.id;
		const found = await getOwnedCaretaker(data.caretakerId, ownerId);

		await fillPropertyCaretaker(db, {
			propertyId: data.propertyId,
			ownerId,
			userId: found.userId,
		});

		return { id: data.caretakerId, propertyId: data.propertyId };
	});

// Only clears the property: the caretaker and their other properties are kept
export const removeCaretakerFromProperty = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(removeCaretakerSchema)
	.handler(async ({ data, context }) => {
		// Matching the caretaker stops an outdated page from removing someone else
		const [updated] = await db
			.update(property)
			.set({ caretakerId: null })
			.where(
				and(
					eq(property.id, data.propertyId),
					eq(property.ownerId, context.session.user.id),
					eq(property.caretakerId, data.userId),
				),
			)
			.returning({ id: property.id });

		if (!updated) {
			throw new Error("This caretaker is no longer on this property");
		}

		return updated;
	});

export const deleteCaretaker = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		const ownerId = context.session.user.id;
		const found = await getOwnedCaretaker(data.id, ownerId);
		const keepUser = await hasSignedIn(found.userId);

		await db.transaction(async (tx) => {
			await tx
				.update(property)
				.set({ caretakerId: null })
				.where(
					and(
						eq(property.caretakerId, found.userId),
						eq(property.ownerId, ownerId),
					),
				);

			await tx.delete(caretaker).where(eq(caretaker.id, data.id));

			// Deleting a user also deletes everything they own, so an account
			// that has been used is kept
			if (!keepUser) {
				await tx.delete(user).where(eq(user.id, found.userId));
			}
		});

		return { id: data.id };
	});
