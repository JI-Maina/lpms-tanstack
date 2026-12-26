import {
	createFileRoute,
	notFound,
	Outlet,
	redirect,
} from "@tanstack/react-router";
import { z } from "zod";
import NotFound from "#/components/shared/not-found";
import { propertiesQueryOptions } from "#/data/querries";
import { canOpenPage } from "#/lib/roles";

export const Route = createFileRoute("/dashboard/$propertyId")({
	// Set by the All button to show every property instead of this one
	validateSearch: z.object({ all: z.boolean().optional().catch(undefined) }),
	beforeLoad: async ({ context, params, location }) => {
		const { role } = context.user;
		const page = location.pathname.split("/")[3] ?? "";

		if (!canOpenPage(role, page)) {
			throw role === "tenant"
				? redirect({ to: "/dashboard" })
				: redirect({ to: "/dashboard/$propertyId", params });
		}

		// Doesn't wait for a fresh list, which would delay opening the page. The
		// dashboard refreshes it in the background
		const properties = await context.queryClient.ensureQueryData(
			propertiesQueryOptions,
		);

		if (!properties.some((property) => property.id === params.propertyId)) {
			throw notFound();
		}
	},
	component: Outlet,
	// Here and not only on the dashboard, which would hide the sidebar
	notFoundComponent: NotFound,
});
