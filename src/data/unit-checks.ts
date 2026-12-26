import { and, eq } from "drizzle-orm";
import db from "#/db";
import { property, unit } from "#/db/schema";
import type { Transaction } from "#/db/transaction";

// Server only: call this from inside server function handlers.
// The tenant living in the unit, which must be in one of the user's properties.
// Inside a transaction, pass it in: a second connection could wait forever
export async function getCurrentTenantId(
	location: { propertyId: string; unitId: string },
	ownerId: string,
	connection: Pick<Transaction, "select"> = db,
) {
	const [found] = await connection
		.select({ tenantId: unit.tenantId })
		.from(unit)
		.innerJoin(property, eq(unit.propertyId, property.id))
		.where(
			and(
				eq(unit.id, location.unitId),
				eq(property.id, location.propertyId),
				eq(property.ownerId, ownerId),
			),
		);

	if (!found) {
		throw new Error("Unit not found in this property");
	}

	if (!found.tenantId) {
		throw new Error("This unit has no tenant");
	}

	return found.tenantId;
}
