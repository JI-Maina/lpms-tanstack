import { useForm } from "@tanstack/react-form";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { createProperty, createPropertySchema } from "#/data/properties";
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

const emptyProperty = {
	name: "",
	lrl: "",
	type: "apartment" as "apartment" | "house" | "commercial" | "mixed",
	floors: "",
	units: "1",
	waterRatePerUnit: "",
};

export default function AddPropertyDialog() {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: emptyProperty,
		validators: { onSubmit: createPropertySchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await createProperty({ data: value });
			} catch (error) {
				console.error(error);
				setSubmitError("Could not add the property. Please try again.");
				return;
			}

			handleOpenChange(false);
			await router.invalidate();
		},
	});

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen);

		if (!nextOpen) {
			form.reset();
			setSubmitError(null);
		}
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button variant="outline">Add Property</Button>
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
							<PropertyTextField
								field={field}
								label="Name"
								placeholder="e.g. Sunset Apartments"
							/>
						)}
					</form.Field>
					<form.Field name="lrl">
						{(field) => (
							<PropertyTextField
								field={field}
								label="Land reference"
								placeholder="LR number"
							/>
						)}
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
