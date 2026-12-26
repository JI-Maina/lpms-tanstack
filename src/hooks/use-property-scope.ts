import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { propertiesQueryOptions } from "#/data/querries";

const propertyRoute = getRouteApi("/dashboard/$propertyId");

// For pages under /dashboard/$propertyId. They show the property in the URL, or
// every property when the All button is on (?all=true)
export function usePropertyScope() {
	const { propertyId } = propertyRoute.useParams();
	const { all = false } = propertyRoute.useSearch();
	const { data: properties } = useSuspenseQuery(propertiesQueryOptions);
	const property = properties.find((item) => item.id === propertyId);

	return {
		all,
		property,
		// What to fetch: undefined means every property
		scopeId: all ? undefined : propertyId,
		scopeLabel: all ? "All properties" : (property?.name ?? "This property"),
	};
}
