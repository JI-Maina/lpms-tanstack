import { useSuspenseQuery } from "@tanstack/react-query";
import { propertiesQueryOptions } from "#/data/querries";
import { useUserRole } from "./use-can-manage";

// Most tenants are on one property, so they have nothing to switch to
export function useCanSwitchProperty() {
	const role = useUserRole();
	const { data: properties } = useSuspenseQuery(propertiesQueryOptions);

	return role !== "tenant" || properties.length > 1;
}
