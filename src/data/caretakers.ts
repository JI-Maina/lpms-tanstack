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
import { authFnMiddleware, managerFnMiddleware } from "#/middlewares/auth";
import { getManagedProperty, ownedBy, type SessionUser } from "./access";
import {
	assertEmailCanChange,
	createPersonUser,
	hasSignedIn,
} from "./user-checks";

// A caretaker's creator is the owner they work for, even when an admin added
// them. Admins can see and change everyone's
function belongsTo({ id, role }: SessionUser) {
	return role === "admin" ? undefined : eq(caretaker.creatorId, id);
}

async function getOwnedCaretaker(
	caretakerId: string,
	currentUser: SessionUser,
) {
	const [found] = await db
		.select({
			userId: user.id,
			email: user.email,
			ownerId: caretaker.creatorId,
		})
		.from(caretaker)
		.innerJoin(user, eq(caretaker.userId, user.id))
		.where(and(eq(caretaker.id, caretakerId), belongsTo(currentUser)));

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

// The user's caretakers, with the properties they look after. With a property,
// only the one looking after it
export const getCaretakers = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;

		const [caretakers, assignedProperties] = await Promise.all([
			db
				.select({
					id: caretaker.id,
					ownerId: caretaker.creatorId,
					userId: user.id,
					name: user.name,
					email: user.email,
					phoneNumber: user.phoneNumber,
				})
				.from(caretaker)
				.innerJoin(user, eq(caretaker.userId, user.id))
				.where(belongsTo(currentUser))
				.orderBy(asc(user.name)),
			db
				.select({
					id: property.id,
					name: property.name,
					caretakerId: property.caretakerId,
				})
				.from(property)
				.where(and(ownedBy(currentUser), isNotNull(property.caretakerId)))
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
	.middleware([managerFnMiddleware])
	.validator(createCaretakerSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		// On someone else's property, an admin adds them for its owner
		const { ownerId } = data.propertyId
			? await getManagedProperty(data.propertyId, currentUser)
			: { ownerId: currentUser.id };
		const caretakerId = crypto.randomUUID();

		await db.transaction(async (tx) => {
			const userId = await createPersonUser(tx, {
				name: data.name,
				email: data.email,
				phoneNumber: data.phoneNumber,
				role: "caretaker",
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
		const found = await getOwnedCaretaker(data.id, context.session.user);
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
		const { userId, ownerId } = await getOwnedCaretaker(
			data.caretakerId,
			context.session.user,
		);

		// Empty when the account of whoever added them was deleted
		if (!ownerId) {
			throw new Error("This caretaker doesn't work for an owner");
		}

		// Only on their own owner's properties
		await fillPropertyCaretaker(db, {
			propertyId: data.propertyId,
			ownerId,
			userId,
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
					ownedBy(context.session.user),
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
		const currentUser = context.session.user;
		const found = await getOwnedCaretaker(data.id, currentUser);
		const keepUser = await hasSignedIn(found.userId);

		await db.transaction(async (tx) => {
			await tx
				.update(property)
				.set({ caretakerId: null })
				.where(
					and(eq(property.caretakerId, found.userId), ownedBy(currentUser)),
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
