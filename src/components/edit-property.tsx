import { useForm } from "@tanstack/react-form";
import { useRouter } from "@tanstack/react-router";
import { PencilIcon } from "lucide-react";
import { useState } from "react";
import { createPropertySchema, updateProperty } from "#/data/properties";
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
import { Field, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";

type Property = { id: string; name: string };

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
			<DialogContent>
				{/* Mounted only while open, so it always starts from the saved name */}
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
		defaultValues: { name: property.name },
		validators: { onSubmit: createPropertySchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await updateProperty({ data: { id: property.id, name: value.name } });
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
				<DialogDescription>Change the name of this property.</DialogDescription>
			</DialogHeader>

			<form.Field name="name">
				{(field) => {
					const isInvalid = !field.state.meta.isValid;

					return (
						<Field data-invalid={isInvalid}>
							<FieldLabel htmlFor={field.name}>Name</FieldLabel>
							<Input
								id={field.name}
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								aria-invalid={isInvalid}
								autoComplete="off"
							/>
							<FieldError errors={field.state.meta.errors} />
						</Field>
					);
				}}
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
