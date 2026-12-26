import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { invoice, payment, property, tenant, unit, user } from "#/db/schema";
import {
	createPaymentSchema,
	type PaymentInput,
	updatePaymentSchema,
} from "#/lib/schemas/payment";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import {
	canSeeRecord,
	getRecorderColumn,
	managedBy,
	ownedBy,
	recorder,
	type SessionUser,
} from "./access";
import { getCurrentTenantId } from "./unit-checks";

function toPaymentValues(data: PaymentInput) {
	return {
		unitId: data.unitId,
		paymentFor: data.paymentFor,
		paymentDate: data.paymentDate,
		amount: data.amount,
		method: data.method,
		receiptNo: data.receiptNo || null,
	};
}

// Someone who moved out can still pay for a unit they were invoiced or paid for
async function assertCanPayForUnit(
	{
		propertyId,
		unitId,
		tenantId,
	}: { propertyId: string; unitId: string; tenantId: string },
	access: SQL,
) {
	const [found] = await db
		.select({ currentTenantId: unit.tenantId })
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(unit.id, unitId), eq(property.id, propertyId), access));

	if (!found) {
		throw new Error("Unit not found in this property");
	}

	if (found.currentTenantId === tenantId) return;

	const [invoices, payments] = await Promise.all([
		db
			.select({ id: invoice.id })
			.from(invoice)
			.where(and(eq(invoice.unitId, unitId), eq(invoice.tenantId, tenantId)))
			.limit(1),
		db
			.select({ id: payment.id })
			.from(payment)
			.where(and(eq(payment.unitId, unitId), eq(payment.tenantId, tenantId)))
			.limit(1),
	]);

	if (invoices.length <= 0 && payments.length <= 0) {
		throw new Error("This tenant isn't in this unit");
	}
}

async function getOwnedPayment(paymentId: string, currentUser: SessionUser) {
	const [found] = await db
		.select({ unitId: payment.unitId, tenantId: payment.tenantId })
		.from(payment)
		.innerJoin(unit, eq(payment.unitId, unit.id))
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(payment.id, paymentId), ownedBy(currentUser)));

	if (!found) {
		throw new Error("Payment not found");
	}

	return found;
}

// Payments on one or all of the user's properties, newest first. Tenants only
// get their own
export const getPayments = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		return db
			.select({
				id: payment.id,
				paymentFor: payment.paymentFor,
				paymentDate: payment.paymentDate,
				amount: payment.amount,
				method: payment.method,
				receiptNo: payment.receiptNo,
				tenantId: payment.tenantId,
				tenantName: user.name,
				recordedBy: getRecorderColumn(context.session.user),
				property: { id: property.id, name: property.name },
				unit: { id: unit.id, name: unit.name },
			})
			.from(payment)
			.innerJoin(unit, eq(payment.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.leftJoin(tenant, eq(payment.tenantId, tenant.id))
			.leftJoin(user, eq(tenant.userId, user.id))
			.leftJoin(recorder, eq(payment.recordedById, recorder.id))
			.where(
				and(
					canSeeRecord(context.session.user),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(desc(payment.paymentDate), desc(payment.id));
	});

export const createPayment = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createPaymentSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const access = managedBy(currentUser);
		let tenantId = data.tenantId;

		if (tenantId) {
			await assertCanPayForUnit({ ...data, tenantId }, access);
		} else {
			tenantId = await getCurrentTenantId(data, access);
		}

		const [created] = await db
			.insert(payment)
			.values({
				id: crypto.randomUUID(),
				tenantId,
				recordedById: currentUser.id,
				...toPaymentValues(data),
			})
			.returning({ id: payment.id });

		return created;
	});

// Only for owners, so a caretaker can't record cash and then hide it
export const updatePayment = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updatePaymentSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const found = await getOwnedPayment(data.id, currentUser);

		// The payment stays with whoever made it, even after they move out
		const tenantId =
			data.unitId === found.unitId
				? found.tenantId
				: await getCurrentTenantId(data, ownedBy(currentUser));

		await db
			.update(payment)
			.set({ tenantId, ...toPaymentValues(data) })
			.where(eq(payment.id, data.id));

		return { id: data.id };
	});

export const deletePayment = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		await getOwnedPayment(data.id, context.session.user);
		await db.delete(payment).where(eq(payment.id, data.id));

		return { id: data.id };
	});
