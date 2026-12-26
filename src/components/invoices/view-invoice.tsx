import { EyeIcon } from "lucide-react";
import InvoicePaymentDetails from "#/components/payment-accounts/invoice-payment-details";
import ActionButton from "#/components/shared/action-button";
import { formatDate, formatMoney, formatMonth } from "#/lib/format";
import type { InvoiceLine } from "#/lib/invoices";
import { billTypeLabels } from "#/lib/schemas/bill";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../ui/dialog";

export type Invoice = {
	id: string;
	invoiceDate: string;
	billingMonth: string;
	rentAmount: string;
	totalAmount: string;
	tenantName: string;
	property: { id: string; name: string };
	unit: { id: string; name: string };
	bills: InvoiceLine[];
};

export default function ViewInvoiceDialog({ invoice }: { invoice: Invoice }) {
	const hasRent = Number(invoice.rentAmount) > 0;

	return (
		<Dialog>
			<DialogTrigger asChild>
				<ActionButton icon={EyeIcon} tooltip="View invoice" color="blue" />
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<DialogHeader>
					<DialogTitle>
						Invoice for {formatMonth(invoice.billingMonth.slice(0, 7))}
					</DialogTitle>
					<DialogDescription>
						{invoice.tenantName} · {invoice.unit.name}, {invoice.property.name}.
						Dated {formatDate(invoice.invoiceDate)}.
					</DialogDescription>
				</DialogHeader>

				<div className="overflow-hidden rounded-lg border">
					<table className="w-full">
						<tbody className="divide-y">
							{hasRent && <Line label="Rent" amount={invoice.rentAmount} />}
							{invoice.bills.map((bill) => (
								<Line
									key={bill.id}
									label={billTypeLabels[bill.type]}
									details={formatDate(bill.billDate)}
									amount={bill.amount}
								/>
							))}
						</tbody>
						<tfoot className="border-t bg-muted/40 font-medium">
							<Line label="Total" amount={invoice.totalAmount} />
						</tfoot>
					</table>
				</div>

				<InvoicePaymentDetails invoice={invoice} />
			</DialogContent>
		</Dialog>
	);
}

function Line({
	label,
	details,
	amount,
}: {
	label: string;
	details?: string;
	amount: string;
}) {
	return (
		<tr>
			<td className="px-3 py-2">
				{label}
				{details && (
					<span className="text-xs text-muted-foreground"> · {details}</span>
				)}
			</td>
			<td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
				{formatMoney(Number(amount))}
			</td>
		</tr>
	);
}
