import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq, inArray } from "drizzle-orm";
import { DrizzleQueryError } from "drizzle-orm/errors";
import { z } from "zod";
import db from "#/db";
import { paymentAccount, property } from "#/db/schema";
import {
	createPaymentAccountSchema,
	type PaymentAccountInput,
	updatePaymentAccountSchema,
} from "#/lib/schemas/payment-account";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import { canSeeProperty, ownedBy, type SessionUser } from "./access";

const duplicateMessage = "This property already has these payment details";

function toAccountValues(data: PaymentAccountInput) {
	return {
		type: data.type,
		number: data.number,
		accountName: data.accountName,
		bankName: data.type === "bank" ? data.bankName : null,
		paybillAccount:
			data.type === "paybill" ? data.paybillAccount || null : null,
	};
}

function isDuplicateError(error: unknown) {
	const cause = error instanceof DrizzleQueryError ? error.cause : null;

	return cause !== null && cause !== undefined && "code" in cause
		? cause.code === "23505"
		: false;
}

function selectOwnedPropertyIds(currentUser: SessionUser) {
	return db
		.select({ id: property.id })
		.from(property)
		.where(ownedBy(currentUser));
}

// For one or all of the properties the user can see, the first added first.
// Only owners can change them, or a caretaker could have rent sent to themselves
export const getPaymentAccounts = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		return db
			.select({
				id: paymentAccount.id,
				propertyId: paymentAccount.propertyId,
				type: paymentAccount.type,
				number: paymentAccount.number,
				accountName: paymentAccount.accountName,
				bankName: paymentAccount.bankName,
				paybillAccount: paymentAccount.paybillAccount,
			})
			.from(paymentAccount)
			.innerJoin(property, eq(paymentAccount.propertyId, property.id))
			.where(
				and(
					canSeeProperty(context.session.user),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(asc(paymentAccount.createdAt), asc(paymentAccount.id));
	});

export const createPaymentAccount = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createPaymentAccountSchema)
	.handler(async ({ data, context }) => {
		const owned = await db
			.select({ id: property.id, ownerId: property.ownerId })
			.from(property)
			.where(ownedBy(context.session.user));
		const target = owned.find(({ id }) => id === data.propertyId);

		if (!target) {
			throw new Error("Property not found");
		}

		// Only the same owner's, or an admin would send other owners' rent there
		const propertyIds = data.addToAll
			? owned
					.filter(({ ownerId }) => ownerId === target.ownerId)
					.map(({ id }) => id)
			: [data.propertyId];

		return db.transaction(async (tx) => {
			// Other properties that already have these details are left as they are
			const created = await tx
				.insert(paymentAccount)
				.values(
					propertyIds.map((propertyId) => ({
						id: crypto.randomUUID(),
						propertyId,
						...toAccountValues(data),
					})),
				)
				.onConflictDoNothing()
				.returning({ propertyId: paymentAccount.propertyId });

			if (!created.some(({ propertyId }) => propertyId === data.propertyId)) {
				throw new Error(duplicateMessage);
			}

			return { count: created.length };
		});
	});

export const updatePaymentAccount = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updatePaymentAccountSchema)
	.handler(async ({ data, context }) => {
		const [updated] = await db
			.update(paymentAccount)
			.set(toAccountValues(data))
			.where(
				and(
					eq(paymentAccount.id, data.id),
					inArray(
						paymentAccount.propertyId,
						selectOwnedPropertyIds(context.session.user),
					),
				),
			)
			.returning({ id: paymentAccount.id })
			.catch((error) => {
				throw isDuplicateError(error) ? new Error(duplicateMessage) : error;
			});

		if (!updated) {
			throw new Error("Payment details not found");
		}

		return updated;
	});

export const deletePaymentAccount = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		const [deleted] = await db
			.delete(paymentAccount)
			.where(
				and(
					eq(paymentAccount.id, data.id),
					inArray(
						paymentAccount.propertyId,
						selectOwnedPropertyIds(context.session.user),
					),
				),
			)
			.returning({ id: paymentAccount.id });

		if (!deleted) {
			throw new Error("Payment details not found");
		}

		return deleted;
	});
