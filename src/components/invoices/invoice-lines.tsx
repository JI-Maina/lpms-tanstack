import { formatDate, formatMoney } from "#/lib/format";
import type { InvoicedBill } from "#/lib/invoices";
import { billTypeLabels } from "#/lib/schemas/bill";
import { getWaterUsage } from "#/lib/water";

function getReadingDetails({
	reading,
	previousReading,
	waterRate,
}: InvoicedBill) {
	if (!reading || !previousReading || !waterRate) return undefined;

	const usage = getWaterUsage(previousReading, reading);

	return `Meter from ${Number(previousReading)} to ${Number(reading)}: ${usage} units at ${formatMoney(Number(waterRate))}`;
}

// What an invoice charges for, and its total
export default function InvoiceLines({
	invoice,
}: {
	invoice: { rentAmount: string; totalAmount: string; bills: InvoicedBill[] };
}) {
	return (
		<div className="overflow-hidden rounded-lg border">
			<table className="w-full">
				<tbody className="divide-y">
					{Number(invoice.rentAmount) > 0 && (
						<Line label="Rent" amount={invoice.rentAmount} />
					)}
					{invoice.bills.map((bill) => (
						<Line
							key={bill.id}
							label={billTypeLabels[bill.type]}
							date={formatDate(bill.billDate)}
							details={getReadingDetails(bill)}
							amount={bill.amount}
						/>
					))}
				</tbody>
				<tfoot className="border-t bg-muted/40 font-medium">
					<Line label="Total" amount={invoice.totalAmount} />
				</tfoot>
			</table>
		</div>
	);
}

function Line({
	label,
	date,
	details,
	amount,
}: {
	label: string;
	date?: string;
	details?: string;
	amount: string;
}) {
	return (
		<tr>
			<td className="px-3 py-2">
				{label}
				{date && (
					<span className="text-xs text-muted-foreground"> · {date}</span>
				)}
				{details && <p className="text-xs text-muted-foreground">{details}</p>}
			</td>
			<td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
				{formatMoney(Number(amount))}
			</td>
		</tr>
	);
}
