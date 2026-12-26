import { useQuery } from "@tanstack/react-query";
import { propertyQueryOptions } from "#/data/querries";

type ExistingRecord = {
	tenantName: string | null;
	property: { id: string };
	unit: { id: string; name: string };
};

function getUnitOption(
	unit: { id: string; name: string },
	tenantName: string | null | undefined,
) {
	return {
		value: unit.id,
		label: `${unit.name} · ${tenantName || "Unknown tenant"}`,
	};
}

// Options for choosing a unit that has a tenant, for bills and payments.
// Pass the record being edited, if any
export function useTenantUnits(propertyId: string, record?: ExistingRecord) {
	const { data: property, isError } = useQuery({
		...propertyQueryOptions(propertyId),
		enabled: propertyId !== "",
	});

	// The record's own unit is always listed, with the tenant it belongs to,
	// because that tenant may have moved out since
	const originalUnit =
		record && propertyId === record.property.id ? record.unit : null;
	const unitOptions = (property?.units ?? [])
		.filter((unit) => unit.tenant && unit.id !== originalUnit?.id)
		.map((unit) => getUnitOption(unit, unit.tenant?.user?.name));

	if (originalUnit) {
		unitOptions.unshift(getUnitOption(originalUnit, record?.tenantName));
	}

	return {
		unitOptions,
		isError,
		hasNoTenants: property !== undefined && unitOptions.length <= 0,
	};
}
