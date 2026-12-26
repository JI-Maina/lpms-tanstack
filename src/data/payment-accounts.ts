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

function selectOwnedPropertyIds(ownerId: string) {
	return db
		.select({ id: property.id })
		.from(property)
		.where(eq(property.ownerId, ownerId));
}

// For one or all of the signed-in user's properties, the first added first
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
					eq(property.ownerId, context.session.user.id),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(asc(paymentAccount.createdAt), asc(paymentAccount.id));
	});

export const createPaymentAccount = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createPaymentAccountSchema)
	.handler(async ({ data, context }) => {
		const owned = await selectOwnedPropertyIds(context.session.user.id);

		if (!owned.some(({ id }) => id === data.propertyId)) {
			throw new Error("Property not found");
		}

		const propertyIds = data.addToAll
			? owned.map(({ id }) => id)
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
						selectOwnedPropertyIds(context.session.user.id),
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
						selectOwnedPropertyIds(context.session.user.id),
					),
				),
			)
			.returning({ id: paymentAccount.id });

		if (!deleted) {
			throw new Error("Payment details not found");
		}

		return deleted;
	});
