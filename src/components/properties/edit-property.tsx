import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { PencilIcon } from "lucide-react";
import { useState } from "react";
import ActionButton from "#/components/shared/action-button";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { updateProperty } from "#/data/properties";
import { createPropertySchema, propertyTypes } from "#/lib/schemas/property";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

const propertyTypeOptions = propertyTypes.map((type) => ({
	value: type,
	label: type[0].toUpperCase() + type.slice(1),
}));

type Property = {
	id: string;
	name: string;
	lrl: string;
	type: (typeof propertyTypes)[number];
	floors: number | null;
	waterRatePerUnit: string | null;
};

export default function EditPropertyDialog({
	property,
}: {
	property: Property;
}) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<ActionButton
					icon={PencilIcon}
					tooltip={`Edit ${property.name}`}
					color="blue"
				/>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<EditPropertyForm property={property} onSaved={() => setOpen(false)} />
			</DialogContent>
		</Dialog>
	);
}

function EditPropertyForm({
	property,
	onSaved,
}: {
	property: Property;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			name: property.name,
			lrl: property.lrl,
			type: property.type,
			floors: property.floors?.toString() ?? "",
			waterRatePerUnit: property.waterRatePerUnit ?? "",
		},
		validators: { onSubmit: createPropertySchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await updateProperty({ data: { id: property.id, ...value } });
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["properties"] }),
					queryClient.invalidateQueries({ queryKey: ["tenants"] }),
					queryClient.invalidateQueries({ queryKey: ["maintenance"] }),
					queryClient.invalidateQueries({ queryKey: ["payments"] }),
					queryClient.invalidateQueries({ queryKey: ["bills"] }),
					queryClient.invalidateQueries({ queryKey: ["invoices"] }),
					queryClient.invalidateQueries({ queryKey: ["balances"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError("Could not save the property. Please try again.");
				return;
			}

			onSaved();
		},
	});

	return (
		<form
			noValidate
			className="grid gap-4"
			onSubmit={(event) => {
				event.preventDefault();
				form.handleSubmit();
			}}
		>
			<DialogHeader>
				<DialogTitle>Edit Property</DialogTitle>
				<DialogDescription>Update this property's details.</DialogDescription>
			</DialogHeader>

			<form.Field name="name">
				{(field) => <InputField field={field} label="Name" />}
			</form.Field>
			<form.Field name="lrl">
				{(field) => <InputField field={field} label="Land reference" />}
			</form.Field>
			<form.Field name="type">
				{(field) => (
					<SelectField
						field={field}
						label="Type"
						options={propertyTypeOptions}
					/>
				)}
			</form.Field>
			<div className="grid grid-cols-2 gap-3">
				<form.Field name="floors">
					{(field) => <InputField field={field} label="Floors" type="number" />}
				</form.Field>
				<form.Field name="waterRatePerUnit">
					{(field) => (
						<InputField
							field={field}
							label="Water rate per unit"
							placeholder="Optional"
						/>
					)}
				</form.Field>
			</div>

			{submitError && <FieldError>{submitError}</FieldError>}

			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(isSubmitting) => (
					<DialogFooter>
						<DialogClose asChild>
							<Button type="button" variant="outline">
								Cancel
							</Button>
						</DialogClose>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Saving..." : "Save Changes"}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
