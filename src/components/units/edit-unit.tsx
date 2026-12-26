import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import type { MenuDialogProps } from "#/components/shared/menu-dialog-props";
import { updateUnit } from "#/data/units";
import { useCanManage } from "#/hooks/use-can-manage";
import { unitTypes, updateUnitSchema } from "#/lib/schemas/unit";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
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

export type Unit = {
	id: string;
	name: string;
	type: (typeof unitTypes)[number];
	size: string;
	deposit: string;
	rent: string;
};

export default function EditUnitDialog({
	unit,
	propertyId,
	open,
	onOpenChange,
	onCloseAutoFocus,
}: {
	unit: Unit;
	propertyId: string;
} & MenuDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				className="max-h-[90vh] overflow-y-auto sm:max-w-md"
				onCloseAutoFocus={onCloseAutoFocus}
			>
				<EditUnitForm
					unit={unit}
					propertyId={propertyId}
					onSaved={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}

function EditUnitForm({
	unit,
	propertyId,
	onSaved,
}: {
	unit: Unit;
	propertyId: string;
	onSaved: () => void;
}) {
	const canManage = useCanManage();
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			name: unit.name,
			type: unit.type,
			size: unit.size,
			deposit: unit.deposit,
			rent: unit.rent,
		},
		validators: {
			onSubmit: updateUnitSchema.omit({ id: true }),
		},
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await updateUnit({ data: { id: unit.id, ...value } });
				await Promise.all([
					queryClient.invalidateQueries({
						queryKey: ["properties", propertyId],
					}),
					queryClient.invalidateQueries({ queryKey: ["tenants"] }),
					queryClient.invalidateQueries({ queryKey: ["maintenance"] }),
					queryClient.invalidateQueries({ queryKey: ["payments"] }),
					queryClient.invalidateQueries({ queryKey: ["bills"] }),
					queryClient.invalidateQueries({ queryKey: ["invoices"] }),
					queryClient.invalidateQueries({ queryKey: ["balances"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError(
					error instanceof Error
						? error.message
						: "Could not save the unit. Please try again.",
				);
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
				<DialogTitle>Edit Unit</DialogTitle>
				<DialogDescription>Update this unit's details.</DialogDescription>
			</DialogHeader>

			<div className="grid grid-cols-2 gap-3">
				<form.Field name="name">
					{(field) => <InputField field={field} label="Name" />}
				</form.Field>
				<form.Field name="size">
					{(field) => (
						<InputField field={field} label="Size (sq m)" type="number" />
					)}
				</form.Field>
			</div>
			<form.Field name="type">
				{(field) => (
					<SelectField field={field} label="Type" options={unitTypeOptions} />
				)}
			</form.Field>
			<div className="grid grid-cols-2 gap-3">
				<form.Field name="deposit">
					{(field) => (
						<InputField
							field={field}
							label={canManage ? "Deposit" : "Deposit (set by the owner)"}
							type="number"
							disabled={!canManage}
						/>
					)}
				</form.Field>
				<form.Field name="rent">
					{(field) => (
						<InputField
							field={field}
							label={canManage ? "Rent" : "Rent (set by the owner)"}
							type="number"
							disabled={!canManage}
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
