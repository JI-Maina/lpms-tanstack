import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { WalletIcon } from "lucide-react";
import { useState } from "react";
import AddPaymentDialog from "#/components/payments/add-payment";
import DeletePaymentDialog from "#/components/payments/delete-payment";
import EditPaymentDialog from "#/components/payments/edit-payment";
import type { Payment } from "#/components/payments/payment-form";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import FilterSelect from "#/components/shared/filter-select";
import PageHeader from "#/components/shared/page-header";
import PropertyLink from "#/components/shared/property-link";
import RecordedBy from "#/components/shared/recorded-by";
import Search from "#/components/shared/search";
import { paymentsQueryOptions } from "#/data/querries";
import { useCanManage, useUserRole } from "#/hooks/use-can-manage";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { formatDate, formatMoney, formatMonth } from "#/lib/format";
import {
	type PaymentType,
	paymentMethodLabels,
	paymentTypeLabels,
	paymentTypes,
} from "#/lib/schemas/payment";

export const Route = createFileRoute("/dashboard/$propertyId/payments/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		const scopeId = deps.all ? undefined : params.propertyId;
		await context.queryClient.query(paymentsQueryOptions(scopeId));
	},
	component: PaymentsPage,
});

const typeOptions = paymentTypes.map((type) => ({
	value: type,
	label: paymentTypeLabels[type],
}));

function getMonth(payment: Payment) {
	return payment.paymentDate.slice(0, 7);
}

function getTotal(payments: Payment[], type: PaymentType) {
	return payments
		.filter((payment) => payment.paymentFor === type)
		.reduce((total, payment) => total + Number(payment.amount), 0);
}

// Deposits are kept apart because they may have to be paid back
function getSummary(payments: Payment[]) {
	return [
		payments.length === 1 ? "1 payment" : `${payments.length} payments`,
		`${formatMoney(getTotal(payments, "rent_and_bills"))} rent and bills`,
		`${formatMoney(getTotal(payments, "deposit"))} deposits`,
	].join(" · ");
}

function PaymentsPage() {
	const canManage = useCanManage();
	// The server only sends tenants their own
	const isTenant = useUserRole() === "tenant";
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: payments } = useSuspenseQuery(paymentsQueryOptions(scopeId));
	const [query, setQuery] = useState("");
	const [month, setMonth] = useState("");
	const [type, setType] = useState("");

	// Newest first, like the payments. The chosen month stays listed even if its
	// last payment is deleted
	const months = [...new Set([...payments.map(getMonth), month])]
		.filter(Boolean)
		.sort()
		.reverse();

	const normalizedQuery = query.trim().toLowerCase();
	const filteredPayments = payments.filter(
		(payment) =>
			(!month || getMonth(payment) === month) &&
			(!type || payment.paymentFor === type) &&
			[
				payment.tenantName,
				payment.unit.name,
				payment.property.name,
				payment.receiptNo,
				paymentMethodLabels[payment.method],
			]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Payments"
				description={`${scopeLabel} · ${getSummary(filteredPayments)}`}
			>
				<AllPropertiesButton />
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search payments"
				/>
				{!isTenant && <AddPaymentDialog propertyId={scopeId} />}
			</PageHeader>

			{payments.length > 0 && (
				<div className="flex flex-col gap-3 sm:flex-row">
					<FilterSelect
						value={month}
						onChange={setMonth}
						label="Filter by month"
						allLabel="All months"
						options={months.map((value) => ({
							value,
							label: formatMonth(value),
						}))}
					/>
					<FilterSelect
						value={type}
						onChange={setType}
						label="Filter by type"
						allLabel="All types"
						options={typeOptions}
					/>
				</div>
			)}

			{payments.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<WalletIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No payments yet</p>
					<p className="text-sm text-muted-foreground">
						{isTenant
							? "They appear here once your landlord records one."
							: "Record the first payment from a tenant."}
					</p>
				</div>
			) : filteredPayments.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching payments</p>
					<p className="text-sm text-muted-foreground">
						Try a different search, month, or type.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[820px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Date</th>
								{!isTenant && <th className="px-3 py-2 font-medium">Tenant</th>}
								<th className="px-3 py-2 font-medium">Unit</th>
								<th className="px-3 py-2 font-medium">Payment for</th>
								<th className="px-3 py-2 font-medium">Method</th>
								<th className="px-3 py-2 font-medium">Amount</th>
								{canManage && (
									<th className="px-3 py-2 text-right font-medium">Actions</th>
								)}
							</tr>
						</thead>
						<tbody>
							{filteredPayments.map((payment) => (
								<tr key={payment.id} className="border-b last:border-0">
									<td className="px-3 py-2 whitespace-nowrap">
										{formatDate(payment.paymentDate)}
										<RecordedBy name={payment.recordedBy} />
									</td>
									{!isTenant && (
										<td className="px-3 py-2 font-medium">
											{payment.tenantName ?? "—"}
										</td>
									)}
									<td className="px-3 py-2">
										<p>{payment.unit.name}</p>
										<PropertyLink property={payment.property} />
									</td>
									<td className="px-3 py-2">
										{paymentTypeLabels[payment.paymentFor]}
									</td>
									<td className="px-3 py-2">
										<p>{paymentMethodLabels[payment.method]}</p>
										{payment.receiptNo && (
											<p className="text-xs text-muted-foreground">
												{payment.receiptNo}
											</p>
										)}
									</td>
									<td className="px-3 py-2 font-medium whitespace-nowrap">
										{formatMoney(Number(payment.amount))}
									</td>
									{canManage && (
										<td className="px-3 py-2">
											<div className="flex items-center justify-end gap-1">
												<EditPaymentDialog payment={payment} />
												<DeletePaymentDialog payment={payment} />
											</div>
										</td>
									)}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</main>
	);
}
