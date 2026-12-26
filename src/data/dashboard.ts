import { createServerFn } from "@tanstack/react-start";
import {
	and,
	count,
	desc,
	eq,
	gte,
	lt,
	ne,
	type SQL,
	sql,
	sum,
} from "drizzle-orm";
import db from "#/db";
import {
	invoice,
	maintenance,
	meterReading,
	payment,
	paymentAccount,
	property,
	tenant,
	unit,
	user,
} from "#/db/schema";
import { buildDashboard, getChartMonths } from "#/lib/dashboard";
import { getNextMonthStart } from "#/lib/invoices";
import { authFnMiddleware } from "#/middlewares/auth";
import { managedBy } from "./access";
import { selectTenantBalances } from "./tenant-balances";
import { getTenantDashboard } from "./tenant-dashboard";

const RECENT_PAYMENTS = 5;

// In Kenya's time, whichever time zone the server is in
function getCurrentMonth() {
	return new Date()
		.toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" })
		.slice(0, 7);
}

// Each role gets different data, so nobody is sent something they can't see
export const getDashboard = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.handler(async ({ context }) => {
		const currentUser = context.session.user;
		const { id, role } = currentUser;
		const month = getCurrentMonth();

		if (role === "tenant") {
			return { view: "tenant" as const, ...(await getTenantDashboard(id)) };
		}

		const summary = await getManagerDashboard(managedBy(currentUser), month);

		if (role === "caretaker") {
			return {
				view: "manager" as const,
				...summary,
				// Income against costs is only for owners, like statements
				months: [],
				// Only owners can add payment details
				attention: summary.attention.filter(
					({ type }) => type !== "no_payment_details",
				),
			};
		}

		return { view: "manager" as const, ...summary };
	});

async function getManagerDashboard(inScope: SQL, month: string) {
	const monthStart = `${month}-01`;
	const nextMonthStart = getNextMonthStart(month);
	const chartStart = `${getChartMonths(month)[0]}-01`;

	const paymentMonth = sql<string>`to_char(${payment.paymentDate}, 'YYYY-MM')`;
	const jobMonth = sql<string>`to_char(${maintenance.date}, 'YYYY-MM')`;

	const [
		properties,
		units,
		invoices,
		readings,
		received,
		maintenanceCosts,
		openJobs,
		payableProperties,
		recentPayments,
		balances,
	] = await Promise.all([
		db
			.select({
				id: property.id,
				name: property.name,
				waterRate: property.waterRatePerUnit,
				ownerName: user.name,
			})
			.from(property)
			.innerJoin(user, eq(property.ownerId, user.id))
			.where(inScope),
		db
			.select({
				id: unit.id,
				propertyId: unit.propertyId,
				tenantId: unit.tenantId,
				rent: unit.rent,
			})
			.from(unit)
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(inScope),
		db
			.select({
				unitId: invoice.unitId,
				tenantId: invoice.tenantId,
				totalAmount: invoice.totalAmount,
			})
			.from(invoice)
			.innerJoin(unit, eq(invoice.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(and(inScope, eq(invoice.billingMonth, monthStart))),
		db
			.selectDistinct({ unitId: meterReading.unitId })
			.from(meterReading)
			.innerJoin(unit, eq(meterReading.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(
				and(
					inScope,
					gte(meterReading.readingDate, monthStart),
					lt(meterReading.readingDate, nextMonthStart),
				),
			),
		db
			.select({
				propertyId: unit.propertyId,
				month: paymentMonth,
				total: sql<string>`${sum(payment.amount)}`,
			})
			.from(payment)
			.innerJoin(unit, eq(payment.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(
				and(
					inScope,
					eq(payment.paymentFor, "rent_and_bills"),
					gte(payment.paymentDate, chartStart),
					lt(payment.paymentDate, nextMonthStart),
				),
			)
			.groupBy(unit.propertyId, paymentMonth),
		db
			.select({
				month: jobMonth,
				total: sql<string>`coalesce(${sum(maintenance.fee)}, 0)`,
			})
			.from(maintenance)
			.innerJoin(property, eq(maintenance.propertyId, property.id))
			.where(
				and(
					inScope,
					eq(maintenance.status, "done"),
					gte(maintenance.date, chartStart),
					lt(maintenance.date, nextMonthStart),
				),
			)
			.groupBy(jobMonth),
		db
			.select({ propertyId: maintenance.propertyId, count: count() })
			.from(maintenance)
			.innerJoin(property, eq(maintenance.propertyId, property.id))
			.where(and(inScope, ne(maintenance.status, "done")))
			.groupBy(maintenance.propertyId),
		db
			.selectDistinct({ propertyId: paymentAccount.propertyId })
			.from(paymentAccount)
			.innerJoin(property, eq(paymentAccount.propertyId, property.id))
			.where(inScope),
		db
			.select({
				id: payment.id,
				paymentFor: payment.paymentFor,
				paymentDate: payment.paymentDate,
				amount: payment.amount,
				method: payment.method,
				tenantName: user.name,
				propertyName: property.name,
				unitName: unit.name,
			})
			.from(payment)
			.innerJoin(unit, eq(payment.unitId, unit.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.leftJoin(tenant, eq(payment.tenantId, tenant.id))
			.leftJoin(user, eq(tenant.userId, user.id))
			.where(inScope)
			.orderBy(desc(payment.paymentDate), desc(payment.id))
			.limit(RECENT_PAYMENTS),
		selectTenantBalances(inScope),
	]);

	return {
		...buildDashboard({
			month,
			properties,
			units,
			invoices,
			readUnitIds: readings.map(({ unitId }) => unitId),
			received,
			maintenanceCosts,
			openJobs,
			payablePropertyIds: payableProperties.map(({ propertyId }) => propertyId),
			balances,
		}),
		recentPayments,
	};
}
