import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { useState } from "react";
import { propertiesQueryOptions } from "#/data/querries";

// The property in the URL. On pages without one, like Dashboard, it's the last
// one visited, or the first in the list
export function useCurrentProperty() {
	const { data: properties } = useSuspenseQuery(propertiesQueryOptions);
	const { propertyId } = useParams({ strict: false });
	const [lastPropertyId, setLastPropertyId] = useState(propertyId);

	if (propertyId && propertyId !== lastPropertyId) {
		setLastPropertyId(propertyId);
	}

	return (
		properties.find((property) => property.id === lastPropertyId) ??
		properties[0]
	);
}
