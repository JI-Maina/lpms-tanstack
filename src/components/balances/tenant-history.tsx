import { useQuery } from "@tanstack/react-query";
import { invoicesQueryOptions, paymentsQueryOptions } from "#/data/querries";
import { buildHistory } from "#/lib/balances";
import { formatDate, formatMoney } from "#/lib/format";
import { DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { FieldError } from "../ui/field";
import BalanceText from "./balance-text";

// Rendered inside a dialog. The tenant's invoices and payments on one property
export default function TenantHistory({
	tenantId,
	tenantName,
	propertyId,
}: {
	tenantId: string;
	tenantName: string;
	propertyId: string;
}) {
	const invoices = useQuery(invoicesQueryOptions(propertyId));
	const payments = useQuery(paymentsQueryOptions(propertyId));

	const history = buildHistory(
		(invoices.data ?? []).filter((invoice) => invoice.tenantId === tenantId),
		(payments.data ?? []).filter(
			(payment) =>
				payment.tenantId === tenantId &&
				payment.paymentFor === "rent_and_bills",
		),
	);

	return (
		<>
			<DialogHeader>
				<DialogTitle>{tenantName}'s History</DialogTitle>
				<DialogDescription>
					Invoices and payments for rent and bills, newest first. Deposits
					aren't included.
				</DialogDescription>
			</DialogHeader>

			{invoices.isError || payments.isError ? (
				<FieldError>Could not load this tenant's history.</FieldError>
			) : invoices.isPending || payments.isPending ? (
				<p className="py-6 text-center text-muted-foreground">Loading...</p>
			) : history.length <= 0 ? (
				<p className="rounded-lg border border-dashed px-4 py-6 text-center text-muted-foreground">
					No invoices or payments yet.
				</p>
			) : (
				<ul className="max-h-96 divide-y overflow-y-auto rounded-lg border">
					{history.map((entry) => (
						<li
							key={entry.id}
							className="flex items-start justify-between gap-3 px-3 py-2"
						>
							<div className="min-w-0">
								<p className="font-medium">{entry.label}</p>
								<p className="text-xs text-muted-foreground">
									{formatDate(entry.date)} · {entry.unitName}
								</p>
							</div>
							<div className="shrink-0 text-right">
								<p className="tabular-nums">
									{entry.type === "invoice" ? "+" : "−"}{" "}
									{formatMoney(Number(entry.amount))}
								</p>
								<p className="text-xs">
									<BalanceText balance={entry.balance} />
								</p>
							</div>
						</li>
					))}
				</ul>
			)}
		</>
	);
}
