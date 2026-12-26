import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, max, sql, sum } from "drizzle-orm";
import db from "#/db";
import { invoice, payment, property, tenant, unit, user } from "#/db/schema";
import { buildBalances } from "#/lib/balances";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";

const tenantUnitColumns = {
	tenantId: tenant.id,
	tenantName: user.name,
	property: { id: property.id, name: property.name },
	unit: { id: unit.id, name: unit.name },
};

// What everyone living in, invoiced for or paying for a unit owes. A tenant is
// listed once for each property
export const getTenantBalances = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(async ({ data, context }) => {
		const inScope = and(
			eq(property.ownerId, context.session.user.id),
			data.propertyId ? eq(property.id, data.propertyId) : undefined,
		);

		const [residents, invoiced, paid] = await Promise.all([
			db
				.select(tenantUnitColumns)
				.from(unit)
				.innerJoin(property, eq(unit.propertyId, property.id))
				.innerJoin(tenant, eq(unit.tenantId, tenant.id))
				.innerJoin(user, eq(tenant.userId, user.id))
				.where(inScope),
			db
				.select({
					...tenantUnitColumns,
					total: sql<string>`${sum(invoice.totalAmount)}`,
				})
				.from(invoice)
				.innerJoin(unit, eq(invoice.unitId, unit.id))
				.innerJoin(property, eq(unit.propertyId, property.id))
				.innerJoin(tenant, eq(invoice.tenantId, tenant.id))
				.innerJoin(user, eq(tenant.userId, user.id))
				.where(inScope)
				.groupBy(tenant.id, user.id, property.id, unit.id)
				.orderBy(desc(max(invoice.billingMonth))),
			db
				.select({
					...tenantUnitColumns,
					total: sql<string>`${sum(payment.amount)}`,
				})
				.from(payment)
				.innerJoin(unit, eq(payment.unitId, unit.id))
				.innerJoin(property, eq(unit.propertyId, property.id))
				.innerJoin(tenant, eq(payment.tenantId, tenant.id))
				.innerJoin(user, eq(tenant.userId, user.id))
				.where(and(inScope, eq(payment.paymentFor, "rent_and_bills")))
				.groupBy(tenant.id, user.id, property.id, unit.id)
				.orderBy(desc(max(payment.paymentDate))),
		]);

		return buildBalances(residents, invoiced, paid);
	});
