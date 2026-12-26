import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { createBill, updateBill } from "#/data/bills";
import { propertiesQueryOptions } from "#/data/querries";
import { useTenantUnits } from "#/hooks/use-tenant-units";
import { getErrorMessage } from "#/lib/errors";
import { getToday } from "#/lib/format";
import {
	type BillInput,
	type BillType,
	billFormSchema,
	billTypeLabels,
	manualBillTypes,
} from "#/lib/schemas/bill";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

const typeOptions = manualBillTypes.map((type) => ({
	value: type,
	label: billTypeLabels[type],
}));

export type Bill = {
	id: string;
	type: BillType;
	billDate: string;
	amount: string;
	tenantName: string;
	recordedBy: string | null;
	property: { id: string; name: string };
	unit: { id: string; name: string };
};

export type BillUnit = {
	id: string;
	name: string;
	propertyId: string;
	tenant: { user: { name: string } | null } | null;
};

// Rendered inside a dialog. With a bill it edits it, otherwise it creates one.
// With a unit, the bill is for that unit and the location is not asked.
// With a propertyId, that property is already chosen.
// Water bills are changed through their meter reading instead.
export default function BillForm({
	bill,
	unit,
	propertyId: initialPropertyId = "",
	onCancel,
	onSaved,
}: {
	bill?: Bill;
	unit?: BillUnit;
	propertyId?: string;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const defaultValues: BillInput = {
		propertyId: bill?.property.id ?? unit?.propertyId ?? initialPropertyId,
		unitId: bill?.unit.id ?? unit?.id ?? "",
		type: bill && bill.type !== "water" ? bill.type : "garbage",
		billDate: bill?.billDate ?? getToday(),
		amount: bill?.amount ?? "",
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: billFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				if (bill) {
					await updateBill({ data: { id: bill.id, ...value } });
				} else {
					await createBill({ data: value });
				}
				await queryClient.invalidateQueries({ queryKey: ["bills"] });
			} catch (error) {
				console.error(error);
				setSubmitError(
					getErrorMessage(error, "Could not save the bill. Please try again."),
				);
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
	const { unitOptions, isError, hasNoTenants } = useTenantUnits(
		// With a unit there is nothing to choose
		unit ? "" : propertyId,
		bill,
	);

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
				<DialogTitle>{bill ? "Edit Bill" : "Add Bill"}</DialogTitle>
				<DialogDescription>
					{bill
						? "Update this bill's details."
						: unit
							? `Charge ${unit.tenant?.user?.name ?? "the tenant"} in ${unit.name} for garbage or parking.`
							: "Charge a tenant for garbage or parking. For water, record a meter reading."}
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
								label="Unit and tenant"
								options={[
									{ value: "", label: "Choose a unit" },
									...unitOptions,
								]}
							/>
						)}
					</form.Field>
				</div>
			)}
			{isError && (
				<FieldError>Could not load this property's units.</FieldError>
			)}
			{hasNoTenants && (
				<p className="text-sm text-muted-foreground">
					This property has no tenants. Add a tenant to one of its units first.
				</p>
			)}

			<div className="grid grid-cols-2 items-start gap-3">
				<form.Field name="type">
					{(field) => (
						<SelectField field={field} label="Bill for" options={typeOptions} />
					)}
				</form.Field>
				<form.Field name="amount">
					{(field) => (
						<InputField
							field={field}
							label="Amount (KSh)"
							type="number"
							placeholder="e.g. 300"
						/>
					)}
				</form.Field>
			</div>
			<form.Field name="billDate">
				{(field) => <InputField field={field} label="Bill date" type="date" />}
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
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Saving..." : bill ? "Save Changes" : "Add Bill"}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
