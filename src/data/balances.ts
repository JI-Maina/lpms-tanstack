import { createServerFn } from "@tanstack/react-start";
import { and, eq } from "drizzle-orm";
import { property } from "#/db/schema";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import { managedBy } from "./access";
import { selectTenantBalances } from "./tenant-balances";

// What everyone living in, invoiced for or paying for a unit owes. A tenant is
// listed once for each property
export const getTenantBalances = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(({ data, context }) =>
		selectTenantBalances(
			and(
				managedBy(context.session.user),
				data.propertyId ? eq(property.id, data.propertyId) : undefined,
			),
		),
	);
