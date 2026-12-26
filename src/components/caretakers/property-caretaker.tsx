import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import SelectPerson from "#/components/shared/select-person";
import { assignCaretakerToProperty } from "#/data/caretakers";
import { caretakersQueryOptions } from "#/data/querries";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import CaretakerForm from "./caretaker-form";

type Props = {
	property: { id: string; name: string; ownerId: string };
};

export default function PropertyCaretakerModal({ property }: Props) {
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
					tooltip={`Add caretaker to ${property.name}`}
					text="Add caretaker"
					color="green"
					variant="outline"
					size="sm"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				{isCreating ? (
					<CaretakerForm
						property={property}
						onCancel={() => setIsCreating(false)}
						onSaved={() => setOpen(false)}
					/>
				) : (
					<SelectCaretaker
						property={property}
						onCreateNew={() => setIsCreating(true)}
						onAdded={() => setOpen(false)}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
}

function SelectCaretaker({
	property,
	onCreateNew,
	onAdded,
}: Props & { onCreateNew: () => void; onAdded: () => void }) {
	const queryClient = useQueryClient();
	const {
		data: caretakers = [],
		isPending,
		isError,
	} = useQuery(caretakersQueryOptions());
	// Admins get everyone's caretakers, but only the owner's can be added
	const ownersCaretakers = caretakers.filter(
		({ ownerId }) => ownerId === property.ownerId,
	);

	async function handleAdd(caretakerId: string) {
		await assignCaretakerToProperty({
			data: { propertyId: property.id, caretakerId },
		});
		await Promise.all([
			queryClient.invalidateQueries({ queryKey: ["properties"] }),
			queryClient.invalidateQueries({ queryKey: ["caretakers"] }),
		]);
		onAdded();
	}

	return (
		<SelectPerson
			personType="caretaker"
			title="Add Caretaker"
			description={`Select a caretaker for ${property.name}.`}
			emptyText="Create a caretaker to add them to this property."
			submitLabel="Add to Property"
			// A caretaker can look after more than one property
			people={ownersCaretakers.map(({ properties, ...caretaker }) => ({
				...caretaker,
				note:
					properties.length > 0
						? `Looks after ${properties.map((item) => item.name).join(", ")}`
						: undefined,
			}))}
			isPending={isPending}
			isError={isError}
			onAdd={handleAdd}
			onCreateNew={onCreateNew}
		/>
	);
}
