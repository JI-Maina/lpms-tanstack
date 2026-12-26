import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { createPayment, updatePayment } from "#/data/payments";
import { propertiesQueryOptions } from "#/data/querries";
import { useTenantUnits } from "#/hooks/use-tenant-units";
import { getErrorMessage } from "#/lib/errors";
import { getToday } from "#/lib/format";
import {
	type PaymentInput,
	type PaymentMethod,
	type PaymentType,
	paymentFormSchema,
	paymentMethodLabels,
	paymentMethods,
	paymentTypeLabels,
	paymentTypes,
} from "#/lib/schemas/payment";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

const typeOptions = paymentTypes.map((type) => ({
	value: type,
	label: paymentTypeLabels[type],
}));

const methodOptions = paymentMethods.map((method) => ({
	value: method,
	label: paymentMethodLabels[method],
}));

export type Payment = {
	id: string;
	paymentFor: PaymentType;
	paymentDate: string;
	amount: string;
	method: PaymentMethod;
	receiptNo: string | null;
	tenantName: string | null;
	recordedBy: string | null;
	property: { id: string; name: string };
	unit: { id: string; name: string };
};

// Can be someone who has moved out, paying what they still owe
export type Payer = {
	tenantId: string;
	tenantName: string;
	property: { id: string };
	units: { id: string; name: string }[];
};

// Rendered inside a dialog. With a payment it edits it, otherwise it creates one.
// With a payer, the payment is from them, and only someone with several units is
// asked which one it's for.
// With a propertyId, that property is already chosen.
export default function PaymentForm({
	payment,
	payer,
	propertyId: initialPropertyId = "",
	onCancel,
	onSaved,
}: {
	payment?: Payment;
	payer?: Payer;
	propertyId?: string;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const payerUnit = payer?.units.length === 1 ? payer.units[0] : undefined;

	const defaultValues: PaymentInput = {
		propertyId: payment?.property.id ?? payer?.property.id ?? initialPropertyId,
		unitId: payment?.unit.id ?? payerUnit?.id ?? "",
		paymentFor: payment?.paymentFor ?? "rent_and_bills",
		paymentDate: payment?.paymentDate ?? getToday(),
		amount: payment?.amount ?? "",
		method: payment?.method ?? "mpesa",
		receiptNo: payment?.receiptNo ?? "",
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: paymentFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				if (payment) {
					await updatePayment({ data: { id: payment.id, ...value } });
				} else {
					await createPayment({
						data: { ...value, tenantId: payer?.tenantId },
					});
				}
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["payments"] }),
					queryClient.invalidateQueries({ queryKey: ["balances"] }),
					queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError(
					getErrorMessage(
						error,
						"Could not save the payment. Please try again.",
					),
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
		enabled: !payer,
	});
	const { unitOptions, isError, hasNoTenants } = useTenantUnits(
		// With a payer there is nothing to choose
		payer ? "" : propertyId,
		payment,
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
				<DialogTitle>{payment ? "Edit Payment" : "Add Payment"}</DialogTitle>
				<DialogDescription>
					{payment
						? "Update this payment's details."
						: payer
							? `Record money received from ${payer.tenantName}${payerUnit ? ` for ${payerUnit.name}` : ""}.`
							: "Record money received from a tenant."}
				</DialogDescription>
			</DialogHeader>

			{payer && !payerUnit && (
				<form.Field name="unitId">
					{(field) => (
						<SelectField
							field={field}
							label="Unit"
							options={[
								{ value: "", label: "Choose a unit" },
								...payer.units.map((unit) => ({
									value: unit.id,
									label: unit.name,
								})),
							]}
						/>
					)}
				</form.Field>
			)}
			{!payer && (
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
				<form.Field name="paymentFor">
					{(field) => (
						<SelectField
							field={field}
							label="Payment for"
							options={typeOptions}
						/>
					)}
				</form.Field>
				<form.Field name="amount">
					{(field) => (
						<InputField
							field={field}
							label="Amount (KSh)"
							type="number"
							placeholder="e.g. 15000"
						/>
					)}
				</form.Field>
				<form.Field name="method">
					{(field) => (
						<SelectField field={field} label="Method" options={methodOptions} />
					)}
				</form.Field>
				<form.Field name="paymentDate">
					{(field) => (
						<InputField field={field} label="Date paid" type="date" />
					)}
				</form.Field>
			</div>
			<form.Field name="receiptNo">
				{(field) => (
					<InputField
						field={field}
						label="Receipt number (optional)"
						placeholder="e.g. SC524HUUTM"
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
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting
								? "Saving..."
								: payment
									? "Save Changes"
									: "Add Payment"}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
