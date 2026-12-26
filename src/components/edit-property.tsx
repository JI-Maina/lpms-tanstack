import { useForm } from "@tanstack/react-form";
import { useRouter } from "@tanstack/react-router";
import { PencilIcon } from "lucide-react";
import { useState } from "react";
import {
	createPropertySchema,
	type propertyTypes,
	updateProperty,
} from "#/data/properties";
import { PropertyTextField, PropertyTypeField } from "./property-fields";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { FieldError } from "./ui/field";

type Property = {
	id: string;
	name: string;
	lrl: string;
	type: (typeof propertyTypes)[number];
	floors: number | null;
	units: number;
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
				<Button
					variant="ghost"
					size="icon"
					aria-label={`Edit ${property.name}`}
				>
					<PencilIcon />
				</Button>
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
	const router = useRouter();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			name: property.name,
			lrl: property.lrl,
			type: property.type,
			floors: property.floors?.toString() ?? "",
			units: property.units.toString(),
			waterRatePerUnit: property.waterRatePerUnit ?? "",
		},
		validators: { onSubmit: createPropertySchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await updateProperty({ data: { id: property.id, ...value } });
			} catch (error) {
				console.error(error);
				setSubmitError("Could not save the property. Please try again.");
				return;
			}

			onSaved();
			await router.invalidate();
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
				{(field) => <PropertyTextField field={field} label="Name" />}
			</form.Field>
			<form.Field name="lrl">
				{(field) => <PropertyTextField field={field} label="Land reference" />}
			</form.Field>
			<form.Field name="type">
				{(field) => <PropertyTypeField field={field} />}
			</form.Field>
			<div className="grid grid-cols-2 gap-3">
				<form.Field name="floors">
					{(field) => (
						<PropertyTextField field={field} label="Floors" type="number" />
					)}
				</form.Field>
				<form.Field name="units">
					{(field) => (
						<PropertyTextField field={field} label="Units" type="number" />
					)}
				</form.Field>
			</div>
			<form.Field name="waterRatePerUnit">
				{(field) => (
					<PropertyTextField
						field={field}
						label="Water rate per unit"
						placeholder="Optional"
					/>
				)}
			</form.Field>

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
