import { useSuspenseQuery } from "@tanstack/react-query";
import { FileTextIcon } from "lucide-react";
import { invoicesQueryOptions, paymentsQueryOptions } from "#/data/querries";
import { usePropertyScope } from "#/hooks/use-property-scope";
import { buildHistory, type HistoryEntry } from "#/lib/balances";
import { formatDate, formatMoney } from "#/lib/format";
import BalanceText from "../balances/balance-text";
import AllPropertiesButton from "../shared/all-properties-button";
import PageHeader from "../shared/page-header";

// What tenants see on the statements page: how their balance came about. The
// server only sends them their own invoices and payments
export default function TenantStatement() {
	const { scopeId, scopeLabel } = usePropertyScope();
	const { data: invoices } = useSuspenseQuery(invoicesQueryOptions(scopeId));
	const { data: allPayments } = useSuspenseQuery(paymentsQueryOptions(scopeId));
	const payments = allPayments.filter(
		(payment) => payment.paymentFor === "rent_and_bills",
	);

	// Each property has its own balance
	const properties = new Map(
		[...invoices, ...payments].map(({ property }) => [property.id, property]),
	);

	return (
		<main className="flex flex-col gap-6 px-4 py-6 md:px-6">
			<PageHeader
				title="Statement"
				description={`${scopeLabel} · Your invoices and payments for rent and bills. Deposits aren't included.`}
			>
				<AllPropertiesButton />
			</PageHeader>

			{properties.size <= 0 && (
				<div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
					<FileTextIcon className="mb-3 size-8 text-muted-foreground" />
					<p className="font-medium">Nothing here yet</p>
					<p className="text-sm text-muted-foreground">
						Your invoices and payments appear here with your balance.
					</p>
				</div>
			)}

			{[...properties.values()].map(({ id, name }) => (
				<section key={id} className="flex flex-col gap-3">
					{properties.size > 1 && (
						<h2 className="font-heading text-base font-semibold tracking-tight">
							{name}
						</h2>
					)}
					<HistoryTable
						history={buildHistory(
							invoices.filter((invoice) => invoice.property.id === id),
							payments.filter((payment) => payment.property.id === id),
						)}
					/>
				</section>
			))}
		</main>
	);
}

function HistoryTable({ history }: { history: HistoryEntry[] }) {
	return (
		<div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
			<table className="w-full min-w-[640px] text-sm">
				<thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
					<tr>
						<th className="px-3 py-2 font-medium">Date</th>
						<th className="px-3 py-2 font-medium">Details</th>
						<th className="px-3 py-2 font-medium">Unit</th>
						<th className="px-3 py-2 text-right font-medium">Invoiced</th>
						<th className="px-3 py-2 text-right font-medium">Paid</th>
						<th className="px-3 py-2 text-right font-medium">Balance</th>
					</tr>
				</thead>
				<tbody>
					{history.map((entry) => {
						const amount = formatMoney(Number(entry.amount));

						return (
							<tr key={entry.id} className="border-b last:border-0">
								<td className="px-3 py-2 whitespace-nowrap">
									{formatDate(entry.date)}
								</td>
								<td className="px-3 py-2 font-medium">{entry.label}</td>
								<td className="px-3 py-2">{entry.unitName}</td>
								<td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
									{entry.type === "invoice" ? amount : "—"}
								</td>
								<td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
									{entry.type === "payment" ? amount : "—"}
								</td>
								<td className="px-3 py-2 text-right tabular-nums">
									<BalanceText balance={entry.balance} isOwn />
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
