import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
	property: {
		caretaker: r.one.user({
			from: r.property.caretakerId,
			to: r.user.id,
		}),
		unitList: r.many.unit({
			from: r.property.id,
			to: r.unit.propertyId,
		}),
	},
	unit: {
		tenant: r.one.tenant({
			from: r.unit.tenantId,
			to: r.tenant.id,
		}),
	},
	tenant: {
		user: r.one.user({
			from: r.tenant.userId,
			to: r.user.id,
		}),
	},
}));
