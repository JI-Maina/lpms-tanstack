import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { createMeterReading, updateMeterReading } from "#/data/meter-readings";
import {
	meterReadingsQueryOptions,
	propertiesQueryOptions,
	propertyQueryOptions,
} from "#/data/querries";
import { getErrorMessage } from "#/lib/errors";
import { getToday } from "#/lib/format";
import {
	type MeterReadingInput,
	meterReadingFormSchema,
} from "#/lib/schemas/meter-reading";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";
import ReadingPreview from "./reading-preview";

export type MeterReading = {
	id: string;
	readingDate: string;
	reading: string;
	newMeterStart: string | null;
	waterRate: string | null;
	previousReading: string | null;
	previousDate: string | null;
	billAmount: string | null;
	tenantName: string | null;
	recordedBy: string | null;
	property: { id: string; name: string };
	unit: { id: string; name: string };
};

// Drops the zeros the database adds: "110.100" becomes "110.1"
function toInputValue(value: string | null | undefined) {
	return value ? String(Number(value)) : "";
}

// What a new reading for the unit will be compared with
function useNewReadingDetails(propertyId: string, unitId: string) {
	const enabled = propertyId !== "";
	const { data: property, isError: hasUnitsError } = useQuery({
		...propertyQueryOptions(propertyId),
		enabled,
	});
	const { data: readings, isError: hasReadingsError } = useQuery({
		...meterReadingsQueryOptions(propertyId),
		enabled,
	});

	const units = property?.units ?? [];
	// The readings are sorted newest first
	const latest = readings?.find((item) => item.unit.id === unitId);

	return {
		units,
		isError: hasUnitsError || hasReadingsError,
		isLoaded: property !== undefined && readings !== undefined,
		previous: latest
			? {
					reading: latest.newMeterStart ?? latest.reading,
					date: latest.readingDate,
				}
			: null,
		tenantName:
			units.find((unit) => unit.id === unitId)?.tenant?.user?.name ?? null,
		waterRate: property?.waterRatePerUnit ?? null,
	};
}

// Rendered inside a dialog. With a reading it corrects it, otherwise it records
// a new one. With a unit, the reading is for that unit and the location is not
// asked. With a propertyId, that property is already chosen.
export default function ReadingForm({
	reading,
	unit,
	propertyId: initialPropertyId = "",
	onCancel,
	onSaved,
}: {
	reading?: MeterReading;
	unit?: { id: string; name: string; propertyId: string };
	propertyId?: string;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const defaultValues: MeterReadingInput = {
		propertyId: reading?.property.id ?? unit?.propertyId ?? initialPropertyId,
		unitId: reading?.unit.id ?? unit?.id ?? "",
		readingDate: reading?.readingDate ?? getToday(),
		reading: toInputValue(reading?.reading),
		isNewMeter: Boolean(reading?.newMeterStart),
		newMeterStart: toInputValue(reading?.newMeterStart),
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: meterReadingFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			const { unitId, readingDate, reading: number, newMeterStart } = value;

			try {
				if (reading) {
					await updateMeterReading({
						data: {
							id: reading.id,
							readingDate,
							reading: number,
							newMeterStart,
						},
					});
				} else {
					await createMeterReading({
						data: { unitId, readingDate, reading: number, newMeterStart },
					});
				}
				await queryClient.invalidateQueries({ queryKey: ["bills"] });
			} catch (error) {
				console.error(error);
				setSubmitError(
					getErrorMessage(
						error,
						"Could not save the reading. Please try again.",
					),
				);
				return;
			}

			onSaved();
		},
	});

	const values = useSelector(form.store, (state) => state.values);
	const { data: properties = [] } = useQuery({
		...propertiesQueryOptions,
		enabled: !reading && !unit,
	});
	const details = useNewReadingDetails(
		// A saved reading already has its details
		reading ? "" : values.propertyId,
		values.unitId,
	);

	const preview = reading
		? {
				previous:
					reading.previousReading && reading.previousDate
						? { reading: reading.previousReading, date: reading.previousDate }
						: null,
				tenantName: reading.tenantName,
				waterRate: reading.waterRate,
			}
		: details;
	const canPreview = reading || (values.unitId !== "" && details.isLoaded);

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
				<DialogTitle>{reading ? "Edit Reading" : "Record Reading"}</DialogTitle>
				<DialogDescription>
					{reading
						? `Correct the reading for ${reading.unit.name}, ${reading.property.name}. Its water bill is updated too, and so is the next one.`
						: unit
							? `Enter the water meter's number for ${unit.name}. The bill is worked out for you.`
							: "Enter a water meter's number. The water bill is worked out for you."}
				</DialogDescription>
			</DialogHeader>

			{!reading && !unit && (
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
									{ value: "", label: "Choose a unit" },
									...details.units.map((unit) => ({
										value: unit.id,
										label: `${unit.name} · ${unit.tenant?.user?.name ?? "Vacant"}`,
									})),
								]}
							/>
						)}
					</form.Field>
				</div>
			)}
			{details.isError && (
				<FieldError>
					Could not load this property's units and readings.
				</FieldError>
			)}

			<div className="grid grid-cols-2 items-start gap-3">
				<form.Field name="readingDate">
					{(field) => (
						<InputField field={field} label="Reading date" type="date" />
					)}
				</form.Field>
				<form.Field name="reading">
					{(field) => (
						<InputField
							field={field}
							label={
								values.isNewMeter ? "Old meter's last number" : "Meter reading"
							}
							type="number"
							placeholder="e.g. 126.5"
						/>
					)}
				</form.Field>
			</div>

			{canPreview && (
				<ReadingPreview
					reading={values.reading}
					previous={preview.previous}
					tenantName={preview.tenantName}
					waterRate={preview.waterRate}
				/>
			)}

			<form.Field name="isNewMeter">
				{(field) => (
					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							name={field.name}
							checked={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) => {
								field.handleChange(event.target.checked);
								// New meters usually start from 0
								form.setFieldValue(
									"newMeterStart",
									event.target.checked ? "0" : "",
								);
							}}
							className="size-4 accent-primary"
						/>
						The meter was replaced on this day
					</label>
				)}
			</form.Field>
			{values.isNewMeter && (
				<form.Field name="newMeterStart">
					{(field) => (
						<InputField
							field={field}
							label="New meter starts from"
							type="number"
						/>
					)}
				</form.Field>
			)}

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
								: reading
									? "Save Changes"
									: "Record Reading"}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
