import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { InputField } from "#/components/shared/fields/input-field";
import { SelectField } from "#/components/shared/fields/select-field";
import { createInvoices } from "#/data/invoices";
import { invoiceDraftsQueryOptions } from "#/data/querries";
import { getErrorMessage } from "#/lib/errors";
import { formatDate, formatMoney, formatMonth, getToday } from "#/lib/format";
import {
	getBillingMonths,
	getInvoiceKey,
	type InvoiceDraft,
	sumAmounts,
} from "#/lib/invoices";
import { billTypeLabels } from "#/lib/schemas/bill";
import {
	type InvoiceFormInput,
	invoiceFormSchema,
} from "#/lib/schemas/invoice";
import { Button } from "../ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { FieldError } from "../ui/field";

function getDraftKey(draft: InvoiceDraft) {
	return getInvoiceKey(draft.unit.id, draft.tenantId);
}

function getSaveLabel(count: number) {
	return count > 1 ? `Create ${count} Invoices` : "Create Invoice";
}

// Rendered inside a dialog. Lists what can be invoiced for a month, so it can be
// checked before saving. With a unit, only that unit is listed
export default function CreateInvoicesForm({
	unit,
	propertyId,
	onCancel,
	onSaved,
}: {
	unit?: { id: string; name: string };
	propertyId?: string;
	onCancel: () => void;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [submitError, setSubmitError] = useState<string | null>(null);
	// Every invoice is ticked until the user unticks it
	const [skippedKeys, setSkippedKeys] = useState<string[]>([]);

	const today = getToday();
	const defaultValues: InvoiceFormInput = {
		billingMonth: today.slice(0, 7),
		invoiceDate: today,
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: invoiceFormSchema },
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			try {
				await createInvoices({
					data: {
						...value,
						invoices: selected.map((draft) => ({
							unitId: draft.unit.id,
							tenantId: draft.tenantId,
							totalAmount: draft.totalAmount,
						})),
					},
				});
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["invoices"] }),
					queryClient.invalidateQueries({ queryKey: ["bills"] }),
					queryClient.invalidateQueries({ queryKey: ["balances"] }),
				]);
			} catch (error) {
				console.error(error);
				setSubmitError(
					getErrorMessage(
						error,
						"Could not create the invoices. Please try again.",
					),
				);
				// The list may be out of date
				await queryClient.invalidateQueries({
					queryKey: ["invoices", "drafts"],
				});
				return;
			}

			onSaved();
		},
	});

	const billingMonth = useSelector(
		form.store,
		(state) => state.values.billingMonth,
	);
	const {
		data: drafts = [],
		isPending,
		isError,
	} = useQuery(
		invoiceDraftsQueryOptions({ billingMonth, propertyId, unitId: unit?.id }),
	);
	const selected = drafts.filter(
		(draft) => !skippedKeys.includes(getDraftKey(draft)),
	);
	const total = sumAmounts(selected.map((draft) => draft.totalAmount));

	function toggleDraft(key: string) {
		setSkippedKeys((keys) =>
			keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key],
		);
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
				<DialogTitle>{unit ? "Create Invoice" : "Create Invoices"}</DialogTitle>
				<DialogDescription>
					{unit
						? `Charge ${unit.name}'s rent for the month, and any bills not yet invoiced.`
						: "Charge each tenant their rent for the month, and any bills not yet invoiced."}
				</DialogDescription>
			</DialogHeader>

			<div className="grid grid-cols-2 items-start gap-3">
				<form.Field name="billingMonth">
					{(field) => (
						<SelectField
							field={field}
							label="Month"
							options={getBillingMonths(today).map((month) => ({
								value: month,
								label: formatMonth(month),
							}))}
						/>
					)}
				</form.Field>
				<form.Field name="invoiceDate">
					{(field) => (
						<InputField field={field} label="Invoice date" type="date" />
					)}
				</form.Field>
			</div>

			{isError ? (
				<FieldError>Could not load what can be invoiced.</FieldError>
			) : isPending ? (
				<p className="py-6 text-center text-muted-foreground">Loading...</p>
			) : drafts.length <= 0 ? (
				<div className="rounded-lg border border-dashed px-4 py-6 text-center">
					<p className="font-medium">
						Nothing to invoice for {formatMonth(billingMonth)}
					</p>
					<p className="text-muted-foreground">
						{unit
							? "This unit already has an invoice for this month."
							: "Vacant units, and units already invoiced for this month, are left out."}
					</p>
				</div>
			) : (
				<div className="overflow-hidden rounded-lg border">
					<ul className="max-h-80 divide-y overflow-y-auto">
						{drafts.map((draft) => {
							const key = getDraftKey(draft);

							return (
								<li key={key}>
									<DraftRow
										draft={draft}
										showProperty={!unit && !propertyId}
										isSelected={!skippedKeys.includes(key)}
										onToggle={() => toggleDraft(key)}
									/>
								</li>
							);
						})}
					</ul>
					<div className="flex justify-between gap-3 border-t bg-muted/40 px-3 py-2 font-medium">
						<span>
							{selected.length} of {drafts.length} selected
						</span>
						<span className="tabular-nums">{formatMoney(Number(total))}</span>
					</div>
				</div>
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
						<Button
							type="submit"
							disabled={isSubmitting || selected.length <= 0}
						>
							{isSubmitting ? "Saving..." : getSaveLabel(selected.length)}
						</Button>
					</DialogFooter>
				)}
			</form.Subscribe>
		</form>
	);
}

function DraftRow({
	draft,
	showProperty,
	isSelected,
	onToggle,
}: {
	draft: InvoiceDraft;
	showProperty: boolean;
	isSelected: boolean;
	onToggle: () => void;
}) {
	return (
		<label className="flex items-start gap-3 px-3 py-2 hover:bg-muted/50">
			<input
				type="checkbox"
				checked={isSelected}
				onChange={onToggle}
				className="mt-0.5 size-4 shrink-0 accent-primary"
			/>
			<span className="min-w-0 flex-1">
				<span className="block font-medium">
					{draft.unit.name} · {draft.tenantName}
				</span>
				{showProperty && (
					<span className="block text-xs text-muted-foreground">
						{draft.property.name}
					</span>
				)}
				<span className="block text-xs text-muted-foreground">
					{draft.hasMovedOut
						? "Moved out, so no rent"
						: `Rent ${formatMoney(Number(draft.rentAmount))}`}
				</span>
				{draft.bills.map((bill) => (
					<span key={bill.id} className="block text-xs text-muted-foreground">
						{billTypeLabels[bill.type]} {formatMoney(Number(bill.amount))} ·{" "}
						{formatDate(bill.billDate)}
					</span>
				))}
			</span>
			<span className="font-medium whitespace-nowrap tabular-nums">
				{formatMoney(Number(draft.totalAmount))}
			</span>
		</label>
	);
}
