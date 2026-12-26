import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { createCaretaker, updateCaretaker } from "#/data/caretakers";
import { caretakerFormSchema } from "#/lib/schemas/caretaker";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

export type EditableCaretaker = {
	id: string;
	name: string;
	email: string;
	phoneNumber: string | null;
};

// Rendered inside a dialog. With a caretaker it edits them, otherwise it creates one.
// With a property, the new caretaker is also added to that property.
export default function CaretakerForm({
	caretaker,
	property,
	onCancel,
	onSaved,
}: {
	caretaker?: EditableCaretaker;
	property?: { id: string; name: string };
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			name: caretaker?.name ?? "",
			email: caretaker?.email ?? "",
			phoneNumber: caretaker?.phoneNumber ?? "",
		},
		validators: { onSubmit: caretakerFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				if (caretaker) {
					await updateCaretaker({ data: { id: caretaker.id, ...value } });
				} else {
					await createCaretaker({
						data: { propertyId: property?.id, ...value },
					});
				}

				// Property pages show the caretaker's name
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["caretakers"] }),
					queryClient.invalidateQueries({ queryKey: ["properties"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError(
					error instanceof Error
						? error.message
						: "Could not save the caretaker. Please try again.",
				);
				return;
			}

			onSaved();
		},
	});

	let title = "Create Caretaker";
	let description = "Add someone who looks after your properties.";
	let submitLabel = "Create Caretaker";

	if (caretaker) {
		title = "Edit Caretaker";
		description = "Update this caretaker's details.";
		submitLabel = "Save Changes";
	} else if (property) {
		description = `The new caretaker will be added to ${property.name}.`;
		submitLabel = "Create & Add to Property";
	}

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
				<DialogTitle>{title}</DialogTitle>
				<DialogDescription>{description}</DialogDescription>
			</DialogHeader>

			<form.Field name="name">
				{(field) => (
					<InputField
						field={field}
						label="Full name"
						placeholder="e.g. John Kamau"
					/>
				)}
			</form.Field>
			<form.Field name="email">
				{(field) => (
					<InputField
						field={field}
						label="Email"
						type="email"
						placeholder="john@example.com"
					/>
				)}
			</form.Field>
			<form.Field name="phoneNumber">
				{(field) => (
					<InputField
						field={field}
						label="Phone"
						type="tel"
						placeholder="0700000000"
					/>
				)}
			</form.Field>

			{submitError && <FieldError>{submitError}</FieldError>}

			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(isSubmitting) => (
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isSubmitting}
							onClick={onCancel}
						>
							{property ? "Back" : "Cancel"}
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Saving..." : submitLabel}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
