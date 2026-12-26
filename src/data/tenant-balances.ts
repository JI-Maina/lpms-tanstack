import { and, desc, eq, max, type SQL, sql, sum } from "drizzle-orm";
import db from "#/db";
import { invoice, payment, property, tenant, unit, user } from "#/db/schema";
import { buildBalances } from "#/lib/balances";

const tenantUnitColumns = {
	tenantId: tenant.id,
	tenantName: user.name,
	property: { id: property.id, name: property.name },
	unit: { id: unit.id, name: unit.name },
};

// Server only: call this from inside server function handlers.
// The filter can use the property, unit, tenant and user. Without one, it's
// everyone's balances
export async function selectTenantBalances(inScope: SQL | undefined) {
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
}
