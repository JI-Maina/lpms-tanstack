import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { TextareaField } from "#/components/shared/fields/textarea-field";
import { createMaintenance, updateMaintenance } from "#/data/maintenance";
import { propertiesQueryOptions, propertyQueryOptions } from "#/data/querries";
import { getToday } from "#/lib/format";
import {
	type MaintenanceInput,
	type MaintenanceStatus,
	type MaintenanceType,
	maintenanceFormSchema,
	maintenanceStatuses,
	maintenanceStatusLabels,
	maintenanceTypeLabels,
	maintenanceTypes,
} from "#/lib/schemas/maintenance";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

const typeOptions = maintenanceTypes.map((type) => ({
	value: type,
	label: maintenanceTypeLabels[type],
}));

const statusOptions = maintenanceStatuses.map((status) => ({
	value: status,
	label: maintenanceStatusLabels[status],
}));

export type Maintenance = {
	id: string;
	type: MaintenanceType;
	description: string;
	date: string;
	status: MaintenanceStatus;
	fee: string | null;
	deletedUnitName: string | null;
	property: { id: string; name: string };
	unit: { id: string; name: string } | null;
};

// Rendered inside a dialog. With a maintenance record it edits it, otherwise it
// creates one. With a unit, the job is for that unit and the location is not asked.
// With a propertyId, that property is already chosen.
export default function MaintenanceForm({
	maintenance,
	unit,
	propertyId: initialPropertyId = "",
	onCancel,
	onSaved,
}: {
	maintenance?: Maintenance;
	unit?: { id: string; name: string; propertyId: string };
	propertyId?: string;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const defaultValues: MaintenanceInput = {
		propertyId:
			maintenance?.property.id ?? unit?.propertyId ?? initialPropertyId,
		unitId: maintenance?.unit?.id ?? unit?.id ?? "",
		type: maintenance?.type ?? "plumbing",
		description: maintenance?.description ?? "",
		date: maintenance?.date ?? getToday(),
		status: maintenance?.status ?? "pending",
		fee: maintenance?.fee ?? "",
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: maintenanceFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				if (maintenance) {
					await updateMaintenance({ data: { id: maintenance.id, ...value } });
				} else {
					await createMaintenance({ data: value });
				}
				await queryClient.invalidateQueries({ queryKey: ["maintenance"] });
			} catch (error) {
				console.error(error);
				setSubmitError("Could not save the maintenance. Please try again.");
				return;
			}

			onSaved();
		},
	});

	const propertyId = useSelector(
		form.store,
		(state) => state.values.propertyId,
	);
	const { data: properties = [] } = useQuery({
		...propertiesQueryOptions,
		enabled: !unit,
	});
	const { data: selectedProperty, isError: hasUnitsError } = useQuery({
		...propertyQueryOptions(propertyId),
		enabled: !unit && propertyId !== "",
	});

	const isOriginalProperty = propertyId === maintenance?.property.id;
	// Until the units have loaded, show the one the job is already on
	const units =
		selectedProperty?.units ??
		(isOriginalProperty && maintenance?.unit ? [maintenance.unit] : []);
	const noUnitLabel =
		isOriginalProperty && maintenance?.deletedUnitName
			? `${maintenance.deletedUnitName} (deleted)`
			: "Whole property";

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
				<DialogTitle>
					{maintenance ? "Edit Maintenance" : "Add Maintenance"}
				</DialogTitle>
				<DialogDescription>
					{maintenance
						? "Update this job's details."
						: unit
							? `Record a job for ${unit.name}.`
							: "Record a job for a unit or a whole property."}
				</DialogDescription>
			</DialogHeader>

			{!unit && (
				<div className="grid grid-cols-2 items-start gap-3">
					<form.Field
						name="propertyId"
						listeners={{
							// The chosen unit belongs to the previous property
							onChange: () => form.setFieldValue("unitId", ""),
						}}
					>
						{(field) => (
							<SelectField
								field={field}
								label="Property"
								options={[
									{ value: "", label: "Choose a property" },
									...properties.map((property) => ({
										value: property.id,
										label: property.name,
									})),
								]}
							/>
						)}
					</form.Field>
					<form.Field name="unitId">
						{(field) => (
							<SelectField
								field={field}
								label="Unit"
								options={[
									{ value: "", label: noUnitLabel },
									...units.map((item) => ({
										value: item.id,
										label: item.name,
									})),
								]}
							/>
						)}
					</form.Field>
				</div>
			)}
			{hasUnitsError && (
				<FieldError>Could not load this property's units.</FieldError>
			)}

			<form.Field name="description">
				{(field) => (
					<TextareaField
						field={field}
						label="Description"
						placeholder="e.g. Kitchen sink is leaking"
					/>
				)}
			</form.Field>
			<div className="grid grid-cols-2 items-start gap-3">
				<form.Field name="type">
					{(field) => (
						<SelectField field={field} label="Type" options={typeOptions} />
					)}
				</form.Field>
				<form.Field name="date">
					{(field) => <InputField field={field} label="Date" type="date" />}
				</form.Field>
				<form.Field name="status">
					{(field) => (
						<SelectField field={field} label="Status" options={statusOptions} />
					)}
				</form.Field>
				<form.Field name="fee">
					{(field) => (
						<InputField
							field={field}
							label="Cost (KSh)"
							type="number"
							placeholder="Needed once done"
						/>
					)}
				</form.Field>
			</div>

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
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting
								? "Saving..."
								: maintenance
									? "Save Changes"
									: "Add Maintenance"}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
