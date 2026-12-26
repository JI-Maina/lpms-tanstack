import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { MenuDialogProps } from "#/components/shared/menu-dialog-props";
import SelectPerson from "#/components/shared/select-person";
import TenantForm from "#/components/tenants/tenant-form";
import { availableTenantsQueryOptions } from "#/data/querries";
import { assignTenantToUnit } from "#/data/tenants";
import { Dialog, DialogContent } from "../ui/dialog";

type Props = {
	unit: { id: string; name: string };
	propertyId: string;
};

export default function AddTenantDialog({
	unit,
	propertyId,
	open,
	onOpenChange,
	onCloseAutoFocus,
}: Props & MenuDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				className="max-h-[90vh] overflow-y-auto sm:max-w-md"
				onCloseAutoFocus={onCloseAutoFocus}
			>
				<AddTenant
					unit={unit}
					propertyId={propertyId}
					onAdded={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}

// Inside the dialog's content, so it starts from the list each time it opens
function AddTenant({
	unit,
	propertyId,
	onAdded,
}: Props & { onAdded: () => void }) {
	const [isCreating, setIsCreating] = useState(false);

	if (isCreating) {
		return (
			<TenantForm
				unit={unit}
				propertyId={propertyId}
				onCancel={() => setIsCreating(false)}
				onSaved={onAdded}
			/>
		);
	}

	return (
		<SelectTenant
			unit={unit}
			propertyId={propertyId}
			onCreateNew={() => setIsCreating(true)}
			onAdded={onAdded}
		/>
	);
}

function SelectTenant({
	unit,
	propertyId,
	onCreateNew,
	onAdded,
}: Props & { onCreateNew: () => void; onAdded: () => void }) {
	const queryClient = useQueryClient();
	const {
		data: tenants = [],
		isPending,
		isError,
	} = useQuery(availableTenantsQueryOptions(propertyId));

	async function handleAdd(tenantId: string) {
		await assignTenantToUnit({ data: { unitId: unit.id, tenantId } });
		await Promise.all([
			queryClient.invalidateQueries({
				queryKey: ["properties", propertyId],
			}),
			queryClient.invalidateQueries({ queryKey: ["tenants"] }),
			queryClient.invalidateQueries({ queryKey: ["balances"] }),
		]);
		onAdded();
	}

	return (
		<SelectPerson
			personType="tenant"
			title="Add Tenant"
			description={`Select a tenant for unit ${unit.name}.`}
			emptyText="Create a tenant to add them to this unit."
			submitLabel="Add to Unit"
			// A tenant can be in more than one unit
			people={tenants.map(({ units, ...tenant }) => ({
				...tenant,
				note:
					units.length > 0
						? `Already in ${units.map((item) => `${item.name}, ${item.propertyName}`).join(" and ")}`
						: undefined,
			}))}
			isPending={isPending}
			isError={isError}
			onAdd={handleAdd}
			onCreateNew={onCreateNew}
		/>
	);
}
