import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { createProperty } from "#/data/properties";
import { useCanManage } from "#/hooks/use-can-manage";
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

const emptyProperty = {
	name: "",
	lrl: "",
	type: "apartment" as "apartment" | "house" | "commercial" | "mixed",
	floors: "",
	waterRatePerUnit: "",
};

export default function AddPropertyDialog() {
	const canManage = useCanManage();
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: emptyProperty,
		validators: { onSubmit: createPropertySchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await createProperty({ data: value });
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["properties"] }),
					queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError("Could not add the property. Please try again.");
				return;
			}
			handleOpenChange(false);
		},
	});

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen);

		if (!nextOpen) {
			form.reset();
			setSubmitError(null);
		}
	}

	if (!canManage) return null;

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Add Property
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<form
					noValidate
					className="grid gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						form.handleSubmit();
					}}
				>
					<DialogHeader>
						<DialogTitle>Add Property</DialogTitle>
						<DialogDescription>
							Add a new property to your account.
						</DialogDescription>
					</DialogHeader>

					<form.Field name="name">
						{(field) => (
							<InputField
								field={field}
								label="Name"
								placeholder="e.g. Sunset Apartments"
							/>
						)}
					</form.Field>
					<form.Field name="lrl">
						{(field) => (
							<InputField
								field={field}
								label="Land reference"
								placeholder="LR number"
							/>
						)}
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
							{(field) => (
								<InputField field={field} label="Floors" type="number" />
							)}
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
									{isSubmitting ? "Adding..." : "Add Property"}
								</Button>
							</DialogFooter>
						)}
					</form.Subscribe>
				</form>
			</DialogContent>
		</Dialog>
	);
}
