import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import {
	createPaymentAccount,
	updatePaymentAccount,
} from "#/data/payment-accounts";
import { propertiesQueryOptions } from "#/data/querries";
import { useUserRole } from "#/hooks/use-can-manage";
import { getErrorMessage } from "#/lib/errors";
import type { PaymentAccount } from "#/lib/payment-accounts";
import {
	type PaymentAccountFormInput,
	type PaymentAccountType,
	paymentAccountFormSchema,
	paymentAccountTypeLabels,
	paymentAccountTypes,
} from "#/lib/schemas/payment-account";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldDescription, FieldError } from "../ui/field";

const typeOptions = paymentAccountTypes.map((type) => ({
	value: type,
	label: paymentAccountTypeLabels[type],
}));

const numberFields: Record<
	PaymentAccountType,
	{ label: string; placeholder: string }
> = {
	paybill: { label: "Paybill number", placeholder: "e.g. 247247" },
	till: { label: "Till number", placeholder: "e.g. 5123456" },
	bank: { label: "Bank account number", placeholder: "e.g. 0110123456789" },
	phone: { label: "Phone number", placeholder: "e.g. 0712345678" },
};

// Rendered inside a dialog. With an account it edits it, otherwise it adds one
// to the property
export default function PaymentAccountForm({
	propertyId,
	account,
	onCancel,
	onSaved,
}: {
	propertyId: string;
	account?: PaymentAccount;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const { data: properties = [] } = useQuery(propertiesQueryOptions);
	const isAdmin = useUserRole() === "admin";
	// Admins get everyone's properties, but these only go to the same owner's
	const ownerId = properties.find(({ id }) => id === propertyId)?.ownerId;
	const hasOtherProperties = properties.some(
		(property) => property.ownerId === ownerId && property.id !== propertyId,
	);
	const canAddToAll = !account && hasOtherProperties;

	const defaultValues: PaymentAccountFormInput = {
		type: account?.type ?? "paybill",
		number: account?.number ?? "",
		accountName: account?.accountName ?? "",
		bankName: account?.bankName ?? "",
		paybillAccount: account?.paybillAccount ?? "",
		addToAll: false,
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: paymentAccountFormSchema },
		onSubmit: async ({ value: { addToAll, ...value } }) => {
			setSubmitError(null);

			try {
				if (account) {
					await updatePaymentAccount({ data: { id: account.id, ...value } });
				} else {
					await createPaymentAccount({
						data: { propertyId, addToAll, ...value },
					});
				}
				await queryClient.invalidateQueries({
					queryKey: ["payment-accounts"],
				});
			} catch (error) {
				console.error(error);
				setSubmitError(
					getErrorMessage(
						error,
						"Could not save the payment details. Please try again.",
					),
				);
				return;
			}

			onSaved();
		},
	});

	const type = useSelector(form.store, (state) => state.values.type);
	const hasSharedUnitNames = useSelector(
		form.store,
		({ values }) =>
			values.addToAll &&
			values.type === "paybill" &&
			!values.paybillAccount.trim(),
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
				<DialogTitle>
					{account ? "Edit Payment Details" : "Add Payment Details"}
				</DialogTitle>
				<DialogDescription>
					Where tenants should send their rent. Check the number carefully.
				</DialogDescription>
			</DialogHeader>

			<form.Field name="type">
				{(field) => (
					<SelectField field={field} label="Type" options={typeOptions} />
				)}
			</form.Field>
			{type === "bank" && (
				<form.Field name="bankName">
					{(field) => (
						<InputField
							field={field}
							label="Bank"
							placeholder="e.g. Equity Bank"
						/>
					)}
				</form.Field>
			)}
			<form.Field name="number">
				{(field) => <InputField field={field} {...numberFields[type]} />}
			</form.Field>
			{type === "paybill" && (
				<div className="grid gap-1.5">
					<form.Field name="paybillAccount">
						{(field) => (
							<InputField field={field} label="Account number (optional)" />
						)}
					</form.Field>
					<FieldDescription>
						Leave it empty if tenants should use their unit's name, like A1.
					</FieldDescription>
				</div>
			)}
			<form.Field name="accountName">
				{(field) => (
					<InputField
						field={field}
						label="Name on the account"
						placeholder="What tenants see before they confirm"
					/>
				)}
			</form.Field>

			{canAddToAll && (
				<form.Field name="addToAll">
					{(field) => (
						<label className="flex items-center gap-2 text-sm">
							<input
								type="checkbox"
								name={field.name}
								checked={field.state.value}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.checked)}
								className="size-4 shrink-0 accent-primary"
							/>
							Also add to {isAdmin ? "this owner's" : "my"} other properties
						</label>
					)}
				</form.Field>
			)}
			{canAddToAll && hasSharedUnitNames && (
				<FieldDescription>
					If two properties have a unit with the same name, you won't be able to
					tell which one a payment is for.
				</FieldDescription>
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
							{isSubmitting ? "Saving..." : account ? "Save Changes" : "Add"}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}
