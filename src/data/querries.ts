import { queryOptions } from "@tanstack/react-query";
import { getCaretakers } from "./caretakers";
import { getProperties, getProperty } from "./properties";
import { getAvailableTenants, getTenants } from "./tenants";

export const propertiesQueryOptions = queryOptions({
	queryKey: ["properties"],
	queryFn: () => getProperties(),
});

export const propertyQueryOptions = (propertyId: string) =>
	queryOptions({
		queryKey: ["properties", propertyId],
		queryFn: () => getProperty({ data: { id: propertyId } }),
	});

export const caretakersQueryOptions = queryOptions({
	queryKey: ["caretakers"],
	queryFn: () => getCaretakers(),
});

export const tenantsQueryOptions = queryOptions({
	queryKey: ["tenants"],
	queryFn: () => getTenants(),
});

// Always refetched on open: assigning tenants or deleting units changes who is available
export const availableTenantsQueryOptions = queryOptions({
	queryKey: ["tenants", "available"],
	queryFn: () => getAvailableTenants(),
	staleTime: 0,
});
