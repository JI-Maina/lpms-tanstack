import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ScrollTextIcon } from "lucide-react";
import { useState } from "react";
import CreateInvoicesDialog from "#/components/invoices/create-invoices";
import DeleteInvoiceDialog from "#/components/invoices/delete-invoice";
import ViewInvoiceDialog, {
	type Invoice,
} from "#/components/invoices/view-invoice";
import AllPropertiesButton from "#/components/shared/all-properties-button";
import FilterSelect from "#/components/shared/filter-select";
import PageHeader from "#/components/shared/page-header";
import PropertyLink from "#/components/shared/property-link";
import RecordedBy from "#/components/shared/recorded-by";
import Search from "#/components/shared/search";
import { invoicesQueryOptions } from "#/data/querries";
import { useCanManage, useUserRole } from "#/hooks/use-can-manage";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { formatMoney, formatMonth } from "#/lib/format";
import { sumAmounts } from "#/lib/invoices";
import { billTypeLabels } from "#/lib/schemas/bill";

export const Route = createFileRoute("/dashboard/$propertyId/invoices/")({
	loaderDeps: ({ search }) => ({ all: search.all }),
	loader: async ({ context, params, deps }) => {
		await context.queryClient.query(
			invoicesQueryOptions(deps.all ? undefined : params.propertyId),
		);
	},
	component: InvoicesPage,
});

function getMonth(invoice: Invoice) {
	return invoice.billingMonth.slice(0, 7);
}

function getBillsTotal(invoice: Invoice) {
	return sumAmounts(invoice.bills.map((bill) => bill.amount));
}

function getBillNames(invoice: Invoice) {
	const names = invoice.bills.map((bill) => billTypeLabels[bill.type]);

	return [...new Set(names)].join(", ");
}

function getSummary(invoices: Invoice[]) {
	const total = sumAmounts(invoices.map((invoice) => invoice.totalAmount));

	return `${invoices.length === 1 ? "1 invoice" : `${invoices.length} invoices`} · ${formatMoney(Number(total))}`;
}

function InvoicesPage() {
	const canManage = useCanManage();
	// The server only sends tenants their own
	const isTenant = useUserRole() === "tenant";
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: invoices } = useSuspenseQuery(invoicesQueryOptions(scopeId));
	const [query, setQuery] = useState("");
	const [month, setMonth] = useState("");

	// Newest first, like the invoices. The chosen month stays listed even if its
	// last invoice is deleted
	const months = [...new Set([...invoices.map(getMonth), month])]
		.filter(Boolean)
		.sort()
		.reverse();

	const normalizedQuery = query.trim().toLowerCase();
	const filteredInvoices = invoices.filter(
		(invoice) =>
			(!month || getMonth(invoice) === month) &&
			[invoice.tenantName, invoice.unit.name, invoice.property.name]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Invoices"
				description={`${scopeLabel} · ${getSummary(filteredInvoices)}`}
			>
				<AllPropertiesButton />
				<Search
					value={query}
					onChange={setQuery}
					placeholder="Search invoices"
				/>
				{!isTenant && <CreateInvoicesDialog propertyId={scopeId} />}
			</PageHeader>

			{invoices.length > 0 && (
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
				</div>
			)}

			{invoices.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<ScrollTextIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">No invoices yet</p>
					<p className="text-sm text-muted-foreground">
						{isTenant
							? "They appear here once your landlord sends one."
							: "Create them once the month's meter readings and bills are in."}
					</p>
				</div>
			) : filteredInvoices.length <= 0 ? (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<p className="font-medium">No matching invoices</p>
					<p className="text-sm text-muted-foreground">
						Try a different search or month.
					</p>
				</div>
			) : (
				<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
					<table className="w-full min-w-[820px] text-sm">
						<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
							<tr>
								<th className="px-3 py-2 font-medium">Month</th>
								{!isTenant && <th className="px-3 py-2 font-medium">Tenant</th>}
								<th className="px-3 py-2 font-medium">Unit</th>
								<th className="px-3 py-2 font-medium">Rent</th>
								<th className="px-3 py-2 font-medium">Bills</th>
								<th className="px-3 py-2 font-medium">Total</th>
								<th className="px-3 py-2 text-right font-medium">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredInvoices.map((invoice) => (
								<tr key={invoice.id} className="border-b last:border-0">
									<td className="px-3 py-2 whitespace-nowrap">
										{formatMonth(getMonth(invoice))}
										<RecordedBy name={invoice.recordedBy} />
									</td>
									{!isTenant && (
										<td className="px-3 py-2 font-medium">
											{invoice.tenantName}
										</td>
									)}
									<td className="px-3 py-2">
										<p>{invoice.unit.name}</p>
										<PropertyLink property={invoice.property} />
									</td>
									<td className="px-3 py-2 whitespace-nowrap">
										{Number(invoice.rentAmount) > 0
											? formatMoney(Number(invoice.rentAmount))
											: "—"}
									</td>
									<td className="px-3 py-2">
										{invoice.bills.length > 0 ? (
											<>
												<p className="whitespace-nowrap">
													{formatMoney(Number(getBillsTotal(invoice)))}
												</p>
												<p className="text-xs text-muted-foreground">
													{getBillNames(invoice)}
												</p>
											</>
										) : (
											"—"
										)}
									</td>
									<td className="px-3 py-2 font-medium whitespace-nowrap">
										{formatMoney(Number(invoice.totalAmount))}
									</td>
									<td className="px-3 py-2">
										<div className="flex items-center justify-end gap-1">
											<ViewInvoiceDialog invoice={invoice} />
											{canManage && <DeleteInvoiceDialog invoice={invoice} />}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</main>
	);
}
