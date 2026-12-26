import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { propertiesQueryOptions } from "#/data/querries";

export const Route = createFileRoute("/dashboard/$propertyId")({
	// Set by the All button to show every property instead of this one
	validateSearch: z.object({ all: z.boolean().optional().catch(undefined) }),
	beforeLoad: async ({ context, params }) => {
		const properties = await context.queryClient.query(propertiesQueryOptions);

		if (!properties.some((property) => property.id === params.propertyId)) {
			throw redirect({ to: "/dashboard/properties" });
		}
	},
	component: Outlet,
});
