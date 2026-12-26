import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import { bill, invoiceBill, property, tenant, unit, user } from "#/db/schema";
import type { Transaction } from "#/db/transaction";
import { billFormSchema, updateBillSchema } from "#/lib/schemas/bill";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import { managedBy, ownedBy, recorder } from "./access";
import { getCurrentTenantId } from "./unit-checks";

// A bill the user can still change. It stays locked until the transaction ends,
// so it can't be put on an invoice in the meantime
async function lockEditableBill(tx: Transaction, billId: string, access: SQL) {
	const [found] = await tx
		.select({
			unitId: bill.unitId,
			tenantId: bill.tenantId,
			meterReadingId: bill.meterReadingId,
		})
		.from(bill)
		.innerJoin(unit, eq(bill.unitId, unit.id))
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(bill.id, billId), access))
		.for("update", { of: bill });

	if (!found) {
		throw new Error("Bill not found");
	}

	if (found.meterReadingId) {
		throw new Error("Change this water bill by correcting its meter reading");
	}

	const [invoiced] = await tx
		.select({ invoiceId: invoiceBill.invoiceId })
		.from(invoiceBill)
		.where(eq(invoiceBill.billId, billId));

	if (invoiced) {
		throw new Error("This bill is on an invoice. Delete the invoice first.");
	}

	return found;
}

// Bills on one or all of the properties the user works on, newest first
export const getBills = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		return db
			.select({
				id: bill.id,
				type: bill.type,
				billDate: bill.billDate,
				amount: bill.amount,
				meterReadingId: bill.meterReadingId,
				invoiceId: invoiceBill.invoiceId,
				tenantName: user.name,
				recordedBy: recorder.name,
				property: { id: property.id, name: property.name },
				unit: { id: unit.id, name: unit.name },
			})
			.from(bill)
			.innerJoin(unit, eq(bill.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.innerJoin(tenant, eq(bill.tenantId, tenant.id))
			.innerJoin(user, eq(tenant.userId, user.id))
			.leftJoin(invoiceBill, eq(invoiceBill.billId, bill.id))
			.leftJoin(recorder, eq(bill.recordedById, recorder.id))
			.where(
				and(
					managedBy(context.session.user),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(desc(bill.billDate), desc(bill.id));
	});

export const createBill = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(billFormSchema)
	.handler(async ({ data, context }) => {
		const currentUser = context.session.user;
		const tenantId = await getCurrentTenantId(data, managedBy(currentUser));

		const [created] = await db
			.insert(bill)
			.values({
				id: crypto.randomUUID(),
				type: data.type,
				billDate: data.billDate,
				amount: data.amount,
				unitId: data.unitId,
				tenantId,
				recordedById: currentUser.id,
			})
			.returning({ id: bill.id });

		return created;
	});

export const updateBill = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updateBillSchema)
	.handler(async ({ data, context }) => {
		const access = managedBy(context.session.user);

		await db.transaction(async (tx) => {
			const found = await lockEditableBill(tx, data.id, access);

			// The bill stays with its tenant, even after they move out
			const tenantId =
				data.unitId === found.unitId
					? found.tenantId
					: await getCurrentTenantId(data, access, tx);

			await tx
				.update(bill)
				.set({
					type: data.type,
					billDate: data.billDate,
					amount: data.amount,
					unitId: data.unitId,
					tenantId,
				})
				.where(eq(bill.id, data.id));
		});

		return { id: data.id };
	});

export const deleteBill = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		await db.transaction(async (tx) => {
			await lockEditableBill(tx, data.id, ownedBy(context.session.user));
			await tx.delete(bill).where(eq(bill.id, data.id));
		});

		return { id: data.id };
	});
