import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import SelectPerson from "#/components/shared/select-person";
import TenantForm from "#/components/tenants/tenant-form";
import { availableTenantsQueryOptions } from "#/data/querries";
import { assignTenantToUnit } from "#/data/tenants";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

type Props = {
	unit: { id: string; name: string };
	propertyId: string;
};

export default function AddTenantDialog({ unit, propertyId }: Props) {
	const [open, setOpen] = useState(false);
	const [isCreating, setIsCreating] = useState(false);

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen);

		if (nextOpen) {
			setIsCreating(false);
		}
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<ActionButton
					icon={UserPlusIcon}
					tooltip={`Add tenant to ${unit.name}`}
					color="green"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				{isCreating ? (
					<TenantForm
						unit={unit}
						propertyId={propertyId}
						onCancel={() => setIsCreating(false)}
						onSaved={() => setOpen(false)}
					/>
				) : (
					<SelectTenant
						unit={unit}
						propertyId={propertyId}
						onCreateNew={() => setIsCreating(true)}
						onAdded={() => setOpen(false)}
					/>
				)}
			</DialogContent>
		</Dialog>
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
	} = useQuery(availableTenantsQueryOptions);

	async function handleAdd(tenantId: string) {
		await assignTenantToUnit({ data: { unitId: unit.id, tenantId } });
		await Promise.all([
			queryClient.invalidateQueries({
				queryKey: ["properties", propertyId],
			}),
			queryClient.invalidateQueries({ queryKey: ["tenants"] }),
		]);
		onAdded();
	}

	return (
		<SelectPerson
			personType="tenant"
			title="Add Tenant"
			description={`Select an available tenant for unit ${unit.name}.`}
			emptyText="Create a tenant to add them to this unit."
			submitLabel="Add to Unit"
			people={tenants}
			isPending={isPending}
			isError={isError}
			onAdd={handleAdd}
			onCreateNew={onCreateNew}
		/>
	);
}
