import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { createUnit } from "#/data/units";
import { createUnitSchema, unitTypes } from "#/lib/schemas/unit";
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

const unitTypeOptions = unitTypes.map((type) => ({
	value: type,
	label: type
		.split("_")
		.map((part, index) =>
			index === 0 ? part[0].toUpperCase() + part.slice(1) : part,
		)
		.join(" "),
}));

const emptyUnit = {
	name: "",
	type: "bedsitter" as (typeof unitTypes)[number],
	deposit: "",
	rent: "",
	size: "",
};

export default function AddUnitDialog({ propertyId }: { propertyId: string }) {
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: emptyUnit,
		validators: {
			onSubmit: createUnitSchema.omit({ propertyId: true }),
		},
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await createUnit({ data: { propertyId, ...value } });
				await queryClient.invalidateQueries({ queryKey: ["properties"] });
			} catch (error) {
				console.error(error);
				setSubmitError("Could not add the unit. Please try again.");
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

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Add Unit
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
						<DialogTitle>Add Unit</DialogTitle>
						<DialogDescription>
							Add a new unit to this property.
						</DialogDescription>
					</DialogHeader>

					<div className="grid grid-cols-2 gap-3">
						<form.Field name="name">
							{(field) => (
								<InputField
									field={field}
									label="Name"
									placeholder="e.g. A001"
								/>
							)}
						</form.Field>
						<form.Field name="size">
							{(field) => (
								<InputField
									field={field}
									label="Size (sq m)"
									type="number"
									placeholder="e.g. 40"
								/>
							)}
						</form.Field>
					</div>
					<form.Field name="type">
						{(field) => (
							<SelectField
								field={field}
								label="Type"
								options={unitTypeOptions}
							/>
						)}
					</form.Field>
					<div className="grid grid-cols-2 gap-3">
						<form.Field name="deposit">
							{(field) => (
								<InputField
									field={field}
									label="Deposit"
									type="number"
									placeholder="e.g. 15000"
								/>
							)}
						</form.Field>
						<form.Field name="rent">
							{(field) => (
								<InputField
									field={field}
									label="Rent"
									type="number"
									placeholder="e.g. 25000"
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
									{isSubmitting ? "Adding..." : "Add Unit"}
								</Button>
							</DialogFooter>
						)}
					</form.Subscribe>
				</form>
			</DialogContent>
		</Dialog>
	);
}
