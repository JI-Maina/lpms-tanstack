import { createServerFn } from "@tanstack/react-start";
import { and, asc, desc, eq, type SQL, sql } from "drizzle-orm";
import { z } from "zod";
import db from "#/db";
import {
	bill,
	invoiceBill,
	meterReading,
	property,
	tenant,
	unit,
	user,
} from "#/db/schema";
import type { Transaction } from "#/db/transaction";
import { formatDate } from "#/lib/format";
import {
	createMeterReadingSchema,
	updateMeterReadingSchema,
} from "#/lib/schemas/meter-reading";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { getWaterAmount, getWaterUsage } from "#/lib/water";
import { authFnMiddleware } from "#/middlewares/auth";
import { managedBy, ownedBy, recorder } from "./access";

// Locks the unit, so two changes to its readings can't run at the same time
async function lockUnit(tx: Transaction, unitId: string, access: SQL) {
	const [found] = await tx
		.select({
			tenantId: unit.tenantId,
			waterRate: property.waterRatePerUnit,
		})
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(and(eq(unit.id, unitId), access))
		.for("update", { of: unit });

	if (!found) {
		throw new Error("Unit not found");
	}

	return found;
}

// The unit's readings with their bills, oldest first
async function getUnitReadings(tx: Transaction, unitId: string) {
	return tx
		.select({
			id: meterReading.id,
			readingDate: meterReading.readingDate,
			reading: meterReading.reading,
			newMeterStart: meterReading.newMeterStart,
			tenantId: meterReading.tenantId,
			waterRate: meterReading.waterRate,
			bill: { id: bill.id, amount: bill.amount, billDate: bill.billDate },
			invoiceId: invoiceBill.invoiceId,
		})
		.from(meterReading)
		.leftJoin(bill, eq(bill.meterReadingId, meterReading.id))
		.leftJoin(invoiceBill, eq(invoiceBill.billId, bill.id))
		.where(eq(meterReading.unitId, unitId))
		.orderBy(asc(meterReading.readingDate));
}

type UnitReading = Awaited<ReturnType<typeof getUnitReadings>>[number];

// The number the meter counted on from, after this reading
function getMeterStart(reading: UnitReading) {
	return Number(reading.newMeterStart ?? reading.reading);
}

// Null when there is nothing to bill: a first reading, a vacant unit or no usage
function getWaterCharge(current: UnitReading, previous?: UnitReading) {
	if (!previous || !current.tenantId || !current.waterRate) return null;

	const usage = getWaterUsage(getMeterStart(previous), current.reading);
	const amount = getWaterAmount(usage, current.waterRate);

	return amount === 0 ? null : amount.toFixed(2);
}

// Makes the unit's water bills match its readings. Run it after every change,
// because each reading also decides the bill of the one after it
async function syncWaterBills(
	tx: Transaction,
	unitId: string,
	recordedById: string,
) {
	const readings = await getUnitReadings(tx, unitId);

	for (const [index, current] of readings.entries()) {
		const previous = readings[index - 1];

		if (previous && Number(current.reading) < getMeterStart(previous)) {
			throw new Error(
				`The reading on ${formatDate(current.readingDate)} can't be lower than the one on ${formatDate(previous.readingDate)} (${getMeterStart(previous)})`,
			);
		}

		const amount = getWaterCharge(current, previous);
		const isUpToDate = current.bill
			? current.bill.amount === amount &&
				current.bill.billDate === current.readingDate
			: amount === null;

		if (isUpToDate) continue;

		if (current.invoiceId) {
			throw new Error(
				`The water bill for ${formatDate(current.readingDate)} is on an invoice, so it can't change. Delete the invoice first.`,
			);
		}

		if (current.bill && amount) {
			await tx
				.update(bill)
				.set({ amount, billDate: current.readingDate })
				.where(eq(bill.id, current.bill.id));
		} else if (current.bill) {
			await tx.delete(bill).where(eq(bill.id, current.bill.id));
		} else if (amount && current.tenantId) {
			await tx.insert(bill).values({
				id: crypto.randomUUID(),
				type: "water",
				billDate: current.readingDate,
				amount,
				unitId,
				tenantId: current.tenantId,
				meterReadingId: current.id,
				recordedById,
			});
		}
	}
}

// The reading and the ones before and after it, with its unit locked
async function lockReading(tx: Transaction, readingId: string, access: SQL) {
	const [found] = await tx
		.select({ unitId: meterReading.unitId })
		.from(meterReading)
		.where(eq(meterReading.id, readingId));

	if (!found) {
		throw new Error("Reading not found");
	}

	await lockUnit(tx, found.unitId, access);

	const readings = await getUnitReadings(tx, found.unitId);
	const index = readings.findIndex((item) => item.id === readingId);
	const current = readings[index];

	if (!current) {
		throw new Error("Reading not found");
	}

	return {
		unitId: found.unitId,
		current,
		previous: readings[index - 1],
		next: readings[index + 1],
	};
}

// Readings on one or all of the properties the user works on, newest first
export const getMeterReadings = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		const previous = sql`over (partition by ${meterReading.unitId} order by ${meterReading.readingDate})`;

		return db
			.select({
				id: meterReading.id,
				readingDate: meterReading.readingDate,
				reading: meterReading.reading,
				newMeterStart: meterReading.newMeterStart,
				waterRate: meterReading.waterRate,
				// Where the meter counted on from, or null for a first reading
				previousReading: sql<
					string | null
				>`lag(coalesce(${meterReading.newMeterStart}, ${meterReading.reading})) ${previous}`,
				previousDate: sql<
					string | null
				>`(lag(${meterReading.readingDate}) ${previous})::text`,
				billAmount: bill.amount,
				invoiceId: invoiceBill.invoiceId,
				tenantName: user.name,
				// Of the bill. Without a bill there is none
				recordedBy: recorder.name,
				property: { id: property.id, name: property.name },
				unit: { id: unit.id, name: unit.name },
			})
			.from(meterReading)
			.innerJoin(unit, eq(meterReading.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.leftJoin(tenant, eq(meterReading.tenantId, tenant.id))
			.leftJoin(user, eq(tenant.userId, user.id))
			.leftJoin(bill, eq(bill.meterReadingId, meterReading.id))
			.leftJoin(invoiceBill, eq(invoiceBill.billId, bill.id))
			.leftJoin(recorder, eq(bill.recordedById, recorder.id))
			.where(
				and(
					managedBy(context.session.user),
					data.propertyId ? eq(property.id, data.propertyId) : undefined,
				),
			)
			.orderBy(desc(meterReading.readingDate), desc(meterReading.id));
	});

export const createMeterReading = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(createMeterReadingSchema)
	.handler(async ({ data, context }) => {
		const id = crypto.randomUUID();

		await db.transaction(async (tx) => {
			const { tenantId, waterRate } = await lockUnit(
				tx,
				data.unitId,
				managedBy(context.session.user),
			);
			const latest = (await getUnitReadings(tx, data.unitId)).at(-1);

			// Older readings may belong to a tenant who has since moved out
			if (latest && data.readingDate <= latest.readingDate) {
				throw new Error(
					`Choose a date after the last reading, on ${formatDate(latest.readingDate)}`,
				);
			}

			if (latest && tenantId && !waterRate) {
				throw new Error("Set the property's water rate first");
			}

			await tx.insert(meterReading).values({
				id,
				unitId: data.unitId,
				readingDate: data.readingDate,
				reading: data.reading,
				newMeterStart: data.newMeterStart || null,
				tenantId,
				waterRate,
			});

			await syncWaterBills(tx, data.unitId, context.session.user.id);
		});

		return { id };
	});

export const updateMeterReading = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(updateMeterReadingSchema)
	.handler(async ({ data, context }) => {
		await db.transaction(async (tx) => {
			const { unitId, previous, next } = await lockReading(
				tx,
				data.id,
				managedBy(context.session.user),
			);

			if (previous && data.readingDate <= previous.readingDate) {
				throw new Error(
					`Choose a date after the previous reading, on ${formatDate(previous.readingDate)}`,
				);
			}

			if (next && data.readingDate >= next.readingDate) {
				throw new Error(
					`Choose a date before the next reading, on ${formatDate(next.readingDate)}`,
				);
			}

			await tx
				.update(meterReading)
				.set({
					readingDate: data.readingDate,
					reading: data.reading,
					newMeterStart: data.newMeterStart || null,
				})
				.where(eq(meterReading.id, data.id));

			await syncWaterBills(tx, unitId, context.session.user.id);
		});

		return { id: data.id };
	});

export const deleteMeterReading = createServerFn({ method: "POST" })
	.middleware([authFnMiddleware])
	.validator(z.object({ id: z.string().min(1) }))
	.handler(async ({ data, context }) => {
		await db.transaction(async (tx) => {
			const { unitId, current, previous, next } = await lockReading(
				tx,
				data.id,
				ownedBy(context.session.user),
			);

			if (current.invoiceId) {
				throw new Error(
					"This reading's bill is on an invoice. Delete the invoice first.",
				);
			}

			// Without it, the new meter would be compared with the old one
			if (previous && next && current.newMeterStart !== null) {
				throw new Error(
					"Later readings are from the new meter. Correct this reading instead.",
				);
			}

			// Its usage moves to the next reading, which could be someone else's
			if (previous && next?.tenantId && next.tenantId !== current.tenantId) {
				throw new Error(
					"The next reading is for a different tenant, who would be charged for this water. Correct this reading instead.",
				);
			}

			// The reading's bill is deleted with it
			await tx.delete(meterReading).where(eq(meterReading.id, data.id));
			await syncWaterBills(tx, unitId, context.session.user.id);
		});

		return { id: data.id };
	});
