import { createServerFn } from "@tanstack/react-start";
import { propertyScopeSchema } from "#/lib/schemas/property";
import { authFnMiddleware } from "#/middlewares/auth";
import { selectTenantBalances } from "./tenant-balances";

// What everyone living in, invoiced for or paying for a unit owes. A tenant is
// listed once for each property
export const getTenantBalances = createServerFn({ method: "GET" })
	.middleware([authFnMiddleware])
	.validator(propertyScopeSchema)
	.handler(({ data, context }) =>
		selectTenantBalances(context.session.user.id, data.propertyId),
	);
