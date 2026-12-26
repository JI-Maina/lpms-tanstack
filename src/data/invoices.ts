import { createServerFn } from "@tanstack/react-start";
import {
	and,
	asc,
	desc,
	eq,
	inArray,
	isNull,
	lt,
	type SQL,
	sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { z } from "zod";
import db from "#/db";
import {
	bill,
	invoice,
	invoiceBill,
	meterReading,
	property,
	tenant,
	unit,
	user,
} from "#/db/schema";
import type { Transaction } from "#/db/transaction";
import {
	addInvoicedBills,
	buildInvoiceDrafts,
	getInvoiceKey,
	getNextMonthStart,
} from "#/lib/invoices";
import {
	createInvoicesSchema,
	invoiceDraftsSchema,
} from "#/lib/schemas/invoice";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import {
	canSeeRecord,
	getRecorderColumn,
	managedBy,
	ownedBy,
	recorder,
} from "./access";

const earlierReading = alias(meterReading, "earlier_reading");

type Connection = Pick<Transaction, "select">;

type DraftScope = {
	access: SQL;
	billingMonth: string;
	propertyId?: string;
	unitIds?: string[];
};

const partyColumns = {
	tenantId: tenant.id,
	tenantName: user.name,
	property: { id: property.id, name: property.name },
	unit: { id: unit.id, name: unit.name },
};

function isInScope({ access, propertyId, unitIds }: DraftScope) {
	return and(
		access,
		propertyId ? eq(property.id, propertyId) : undefined,
		unitIds ? inArray(unit.id, unitIds) : undefined,
	);
}

function selectOccupiedUnits(connection: Connection, scope: DraftScope) {
	return connection
		.select({ ...partyColumns, rent: unit.rent })
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.innerJoin(tenant, eq(unit.tenantId, tenant.id))
		.innerJoin(user, eq(tenant.userId, user.id))
		.where(isInScope(scope));
}

// Bills up to the end of the month that aren't on an invoice. Older ones count
// too, so a bill added late is charged the next time
function selectUnchargedBills(connection: Connection, scope: DraftScope) {
	return connection
		.select({
			...partyColumns,
			bill: {
				id: bill.id,
				type: bill.type,
				billDate: bill.billDate,
				amount: bill.amount,
			},
		})
		.from(bill)
		.innerJoin(unit, eq(bill.unitId, unit.id))
		.innerJoin(property, eq(unit.propertyId, property.id))
		.innerJoin(tenant, eq(bill.tenantId, tenant.id))
		.innerJoin(user, eq(tenant.userId, user.id))
		.leftJoin(invoiceBill, eq(invoiceBill.billId, bill.id))
		.where(
			and(
				isInScope(scope),
				isNull(invoiceBill.billId),
				lt(bill.billDate, getNextMonthStart(scope.billingMonth)),
			),
		)
		.orderBy(asc(bill.billDate), asc(bill.id));
}

function selectInvoiced(connection: Connection, scope: DraftScope) {
	return connection
		.select({ unitId: invoice.unitId, tenantId: invoice.tenantId })
		.from(invoice)
		.innerJoin(unit, eq(invoice.unitId, unit.id))
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(
			and(
				isInScope(scope),
				eq(invoice.billingMonth, `${scope.billingMonth}-01`),
			),
		);
}

// What can still be invoiced for a month, for the user to check first
export const getInvoiceDrafts = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(invoiceDraftsSchema)
	.handler(async ({ data, context }) => {
		const scope = {
			access: managedBy(context.session.user),
			billingMonth: data.billingMonth,
			propertyId: data.propertyId,
			unitIds: data.unitId ? [data.unitId] : undefined,
		};
		const [units, bills, invoiced] = await Promise.all([
			selectOccupiedUnits(db, scope),
			selectUnchargedBills(db, scope),
			selectInvoiced(db, scope),
		]);

		return buildInvoiceDrafts(units, bills, invoiced);
	});

export const createInvoices = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createInvoicesSchema)
	.handler(async ({ data, context }) => {
		const scope = {
			access: managedBy(context.session.user),
			billingMonth: data.billingMonth,
			unitIds: data.invoices.map((item) => item.unitId),
		};

		await db.transaction(async (tx) => {
			// Rent, tenants, water bills and other invoices can't change while the
			// units are locked. Always in the same order, so two requests can't
			// wait for each other
			await tx
				.select({ id: unit.id })
				.from(unit)
				.innerJoin(property, eq(unit.propertyId, property.id))
				.where(isInScope(scope))
				.orderBy(asc(unit.id))
				.for("no key update", { of: unit });

			// Garbage and parking bills are changed without locking their unit
			const bills = await selectUnchargedBills(tx, scope).for("update", {
				of: bill,
			});
			const units = await selectOccupiedUnits(tx, scope);
			const invoiced = await selectInvoiced(tx, scope);

			const drafts = new Map(
				buildInvoiceDrafts(units, bills, invoiced).map((draft) => [
					getInvoiceKey(draft.unit.id, draft.tenantId),
					draft,
				]),
			);

			for (const item of data.invoices) {
				const draft = drafts.get(getInvoiceKey(item.unitId, item.tenantId));

				if (!draft || draft.totalAmount !== item.totalAmount) {
					throw new Error(
						"Some rent, bills or invoices changed since you opened this list. Check it again, then save.",
					);
				}

				const invoiceId = crypto.randomUUID();
				await tx.insert(invoice).values({
					id: invoiceId,
					invoiceDate: data.invoiceDate,
					billingMonth: `${data.billingMonth}-01`,
					rentAmount: draft.rentAmount,
					totalAmount: draft.totalAmount,
					unitId: draft.unit.id,
					tenantId: draft.tenantId,
					recordedById: context.session.user.id,
				});

				if (draft.bills.length > 0) {
					await tx
						.insert(invoiceBill)
						.values(draft.bills.map(({ id }) => ({ invoiceId, billId: id })));
				}
			}
		});

		return { count: data.invoices.length };
	});

// Where the meter counted on from, for a query with a water bill's reading
function selectPreviousReading() {
	return db
		.select({
			value: sql`coalesce(${earlierReading.newMeterStart}, ${earlierReading.reading})`,
		})
		.from(earlierReading)
		.where(
			and(
				eq(earlierReading.unitId, meterReading.unitId),
				lt(earlierReading.readingDate, meterReading.readingDate),
			),
		)
		.orderBy(desc(earlierReading.readingDate))
		.limit(1);
}

// Invoices on one or all of the user's properties, newest month first. Tenants
// only get their own
export const getInvoices = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		const inScope = and(
			canSeeRecord(context.session.user),
			data.propertyId ? eq(property.id, data.propertyId) : undefined,
		);

		const [invoices, lines] = await Promise.all([
			db
				.select({
					id: invoice.id,
					invoiceDate: invoice.invoiceDate,
					billingMonth: invoice.billingMonth,
					rentAmount: invoice.rentAmount,
					totalAmount: invoice.totalAmount,
					recordedBy: getRecorderColumn(context.session.user),
					...partyColumns,
				})
				.from(invoice)
				.innerJoin(unit, eq(invoice.unitId, unit.id))
				.innerJoin(property, eq(unit.propertyId, property.id))
				.innerJoin(tenant, eq(invoice.tenantId, tenant.id))
				.innerJoin(user, eq(tenant.userId, user.id))
				.leftJoin(recorder, eq(invoice.recordedById, recorder.id))
				.where(inScope)
				.orderBy(
					desc(invoice.billingMonth),
					asc(property.name),
					asc(unit.name),
					asc(user.name),
				),
			db
				.select({
					invoiceId: invoiceBill.invoiceId,
					bill: {
						id: bill.id,
						type: bill.type,
						billDate: bill.billDate,
						amount: bill.amount,
						// Only for water, to show how the amount was worked out
						reading: meterReading.reading,
						previousReading: sql<string | null>`(${selectPreviousReading()})`,
						waterRate: meterReading.waterRate,
					},
				})
				.from(invoiceBill)
				.innerJoin(bill, eq(invoiceBill.billId, bill.id))
				.innerJoin(invoice, eq(invoiceBill.invoiceId, invoice.id))
				.innerJoin(unit, eq(invoice.unitId, unit.id))
				.innerJoin(property, eq(unit.propertyId, property.id))
				.innerJoin(tenant, eq(invoice.tenantId, tenant.id))
				.leftJoin(meterReading, eq(bill.meterReadingId, meterReading.id))
				.where(inScope)
				.orderBy(asc(bill.billDate), asc(bill.id)),
		]);

		return addInvoicedBills(invoices, lines);
	});

// Its bills are kept, and can be changed or invoiced again
export const deleteInvoice = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		const ownedUnits = db
			.select({ id: unit.id })
			.from(unit)
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(ownedBy(context.session.user));

		const [deleted] = await db
			.delete(invoice)
			.where(and(eq(invoice.id, data.id), inArray(invoice.unitId, ownedUnits)))
			.returning({ id: invoice.id });

		if (!deleted) {
			throw new Error("Invoice not found");
		}

		return deleted;
	});
